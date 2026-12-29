/// <reference types="node" />
// Roda com `node --test` (Node 23.6+ executa TypeScript sem build).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AuthUser, MyClub } from '../api/types.ts';
import { reconcileClubId, resolveSession, type SessionDeps } from './bootstrap.ts';
import { createCallbackRunner } from './callback.ts';
import { decideGuard } from './guard.ts';
import { decideInviteStep } from './invite-flow.ts';
import { clearPendingInvite, hasPendingInvite, savePendingInvite } from './pending-invite.ts';
import { recoverFromUnauthorized } from './recover.ts';
import { safeReturnTo } from './return-to.ts';
import { clearSignedOut, markSignedOut, wasSignedOut } from './signed-out-flag.ts';
import type { KeyValueStorage } from './storage.ts';
import { apiErrorCode, apiErrorMessage } from '../lib/errors.ts';
import { singleFlight } from '../lib/single-flight.ts';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

const apiError = (status: number, code?: string, message = 'x') => ({ response: { status, data: { code, message } } });

const myClub = (id: string): MyClub =>
  ({ club: { id, name: `Clube ${id}` }, member: { id: `m-${id}`, status: 'ACTIVE' } }) as unknown as MyClub;

const user = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: 'u1',
  name: 'Ana Souza',
  email: 'ana@example.com',
  phone: null,
  avatarUrl: null,
  platformRole: 'NONE',
  isSuperAdmin: false,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  portalUrl: 'http://portal.test',
  hasCompany: false,
  clubs: [],
  ...overrides,
});

describe('safeReturnTo', () => {
  it('aceita só caminhos internos', () => {
    assert.equal(safeReturnTo('/membros?x=1'), '/membros?x=1');
    assert.equal(safeReturnTo('/convite/ABC'), '/convite/ABC');
  });
  it('rejeita endereços de outros sites, `//`, barra invertida e valores que não são texto', () => {
    for (const bad of ['https://evil.test', '//evil.test', '/\\evil.test', 'membros', '', undefined, null, 42]) {
      assert.equal(safeReturnTo(bad), '/');
    }
  });
  it('nunca volta para o próprio callback (laço)', () => {
    assert.equal(safeReturnTo('/auth/callback'), '/');
    assert.equal(safeReturnTo('/auth/callback?code=1'), '/');
  });
});

describe('volta do login (/auth/callback)', () => {
  it('troca o código uma única vez, mesmo chamado duas vezes (modo estrito), e só então carrega a sessão', async () => {
    const calls: string[] = [];
    const run = createCallbackRunner({
      completeLogin: async () => {
        calls.push('completeLogin');
        return '/membros';
      },
      startSession: async () => void calls.push('startSession'),
    });
    const [a, b] = await Promise.all([run(), run()]);
    assert.equal(a, '/membros');
    assert.equal(b, '/membros');
    assert.deepEqual(calls, ['completeLogin', 'startSession']);
  });

  it('login cancelado ou vencido: rejeita e não carrega a sessão', async () => {
    let started = false;
    const run = createCallbackRunner({
      completeLogin: () => Promise.reject(new Error('access_denied')),
      startSession: async () => void (started = true),
    });
    await assert.rejects(run());
    assert.equal(started, false);
  });
});

describe('RequireAuth (decideGuard)', () => {
  it('libera só quem está logado', () => {
    assert.equal(decideGuard('signedIn', false), 'allow');
    assert.equal(decideGuard('loading', false), 'wait');
  });
  it('sem usuário vai para o login do Maaxis', () => {
    assert.equal(decideGuard('signedOut', false), 'login');
  });
  it('logo depois de "Sair" mostra "Você saiu" em vez de pedir login de novo', () => {
    assert.equal(decideGuard('signedOut', true), 'signed-out-page');
  });
  it('conta desativada e Maaxis fora do ar têm tela própria', () => {
    assert.equal(decideGuard('disabled', false), 'disabled');
    assert.equal(decideGuard('unavailable', false), 'unavailable');
  });
});

describe('resolveSession (primeiro acesso)', () => {
  const deps = (overrides: Partial<SessionDeps>): SessionDeps => ({
    hasSession: async () => true,
    fetchMe: async () => user(),
    ...overrides,
  });

  it('sem tokens: ninguém logado, sem chamar a API', async () => {
    let asked = false;
    const result = await resolveSession(
      deps({
        hasSession: async () => false,
        fetchMe: async () => {
          asked = true;
          return user();
        },
      }),
    );
    assert.deepEqual(result, { status: 'signedOut' });
    assert.equal(asked, false);
  });

  it('com tokens: guarda a conta e os clubes do /auth/me', async () => {
    const me = user({ clubs: [myClub('c1')] });
    const result = await resolveSession(deps({ fetchMe: async () => me }));
    assert.deepEqual(result, { status: 'signedIn', user: me });
  });

  it('ACCOUNT_DISABLED: conta desativada', async () => {
    const result = await resolveSession(deps({ fetchMe: () => Promise.reject(apiError(401, 'ACCOUNT_DISABLED')) }));
    assert.deepEqual(result, { status: 'disabled' });
  });

  it('MAAXIS_UNAVAILABLE e erros de rede: login indisponível (tentar de novo)', async () => {
    assert.deepEqual(await resolveSession(deps({ fetchMe: () => Promise.reject(apiError(503, 'MAAXIS_UNAVAILABLE')) })), {
      status: 'unavailable',
    });
    assert.deepEqual(await resolveSession(deps({ fetchMe: () => Promise.reject(new Error('Network Error')) })), {
      status: 'unavailable',
    });
  });

  it('UNAUTHENTICATED que sobrou: sessão perdida', async () => {
    const result = await resolveSession(deps({ fetchMe: () => Promise.reject(apiError(401, 'UNAUTHENTICATED')) }));
    assert.deepEqual(result, { status: 'signedOut' });
  });

  it('falha ao ler os tokens guardados: indisponível', async () => {
    const result = await resolveSession(deps({ hasSession: () => Promise.reject(new Error('storage')) }));
    assert.deepEqual(result, { status: 'unavailable' });
  });
});

describe('reconcileClubId', () => {
  const me = user({ clubs: [myClub('c1'), myClub('c2')] });
  it('mantém o clube em que a pessoa é integrante', () => assert.equal(reconcileClubId('c2', me), 'c2'));
  it('descarta clube de outra conta que usou este navegador', () => assert.equal(reconcileClubId('c9', me), null));
  it('sem clube escolhido, continua sem', () => assert.equal(reconcileClubId(null, me), null));
});

describe('super admin só com o papel', () => {
  it('quem decide é o `isSuperAdmin` do /auth/me (papel de plataforma), nunca e-mail ou nome', async () => {
    const admin = user({ email: 'comum@example.com', platformRole: 'MAAXIS_ADMIN', isSuperAdmin: true });
    const common = user({ email: 'admin@maaxis.com.br', platformRole: 'MAAXIS_SUPPORT', isSuperAdmin: false });
    const a = await resolveSession({ hasSession: async () => true, fetchMe: async () => admin });
    const c = await resolveSession({ hasSession: async () => true, fetchMe: async () => common });
    assert.equal(a.status === 'signedIn' && a.user.isSuperAdmin, true);
    assert.equal(c.status === 'signedIn' && c.user.isSuperAdmin, false);
  });
});

describe('401 da API (recoverFromUnauthorized)', () => {
  const make = (token: string | null) => {
    const log: string[] = [];
    return {
      log,
      deps: {
        renew: async () => {
          log.push('renew');
          return token;
        },
        onSessionLost: () => void log.push('lost'),
        onAccountDisabled: () => void log.push('disabled'),
      },
    };
  };

  it('UNAUTHENTICATED: renova e devolve o novo token para repetir a chamada', async () => {
    const { deps, log } = make('novo');
    assert.equal(await recoverFromUnauthorized('UNAUTHENTICATED', deps), 'novo');
    assert.deepEqual(log, ['renew']);
  });
  it('sem como renovar: sessão perdida (volta para o login)', async () => {
    const { deps, log } = make(null);
    assert.equal(await recoverFromUnauthorized('UNAUTHENTICATED', deps), null);
    assert.deepEqual(log, ['renew', 'lost']);
  });
  it('ACCOUNT_DISABLED: não tenta renovar', async () => {
    const { deps, log } = make('novo');
    assert.equal(await recoverFromUnauthorized('ACCOUNT_DISABLED', deps), null);
    assert.deepEqual(log, ['disabled']);
  });
});

describe('singleFlight', () => {
  it('chamadas simultâneas dividem a mesma execução; depois dela, uma nova começa', async () => {
    let runs = 0;
    const renew = singleFlight(async () => {
      runs += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      return `t${runs}`;
    });
    const [a, b] = await Promise.all([renew(), renew()]);
    assert.equal(a, 't1');
    assert.equal(b, 't1');
    assert.equal(await renew(), 't2');
  });
});

describe('convite com e sem login (decideInviteStep)', () => {
  it('sem login: oferece entrar ou criar conta', () => assert.equal(decideInviteStep('signedOut', false), 'offer-login'));
  it('espera descobrir o login antes de decidir', () => assert.equal(decideInviteStep('loading', false), 'wait'));
  it('voltou do login pelo botão do convite: aceita sozinho', () => assert.equal(decideInviteStep('signedIn', true), 'auto-accept'));
  it('já estava logado e só abriu o link: pede confirmação', () => assert.equal(decideInviteStep('signedIn', false), 'confirm'));
  it('conta desativada ou login fora do ar: tela de problema', () => {
    assert.equal(decideInviteStep('disabled', true), 'session-problem');
    assert.equal(decideInviteStep('unavailable', false), 'session-problem');
  });
});

describe('convite pendente e recado de saída (sessionStorage)', () => {
  it('guarda o código para o convite certo e apaga depois', () => {
    const storage = memoryStorage();
    assert.equal(hasPendingInvite(storage, 'ABC'), false);
    savePendingInvite(storage, 'ABC');
    assert.equal(hasPendingInvite(storage, 'ABC'), true);
    assert.equal(hasPendingInvite(storage, 'OUTRO'), false);
    clearPendingInvite(storage);
    assert.equal(hasPendingInvite(storage, 'ABC'), false);
  });
  it('recado de "Você saiu"', () => {
    const storage = memoryStorage();
    assert.equal(wasSignedOut(storage), false);
    markSignedOut(storage);
    assert.equal(wasSignedOut(storage), true);
    clearSignedOut(storage);
    assert.equal(wasSignedOut(storage), false);
  });
});

describe('mensagens de erro da API', () => {
  it('lê o código do servidor', () => assert.equal(apiErrorCode(apiError(401, 'ACCOUNT_DISABLED')), 'ACCOUNT_DISABLED'));
  it('erros de conta e de login têm texto próprio, em linguagem simples', () => {
    assert.match(apiErrorMessage(apiError(401, 'ACCOUNT_DISABLED'), 'x'), /conta está desativada/);
    assert.match(apiErrorMessage(apiError(503, 'MAAXIS_UNAVAILABLE'), 'x'), /fora do ar/);
    assert.match(apiErrorMessage(apiError(403, 'CLUB_LIMIT_REACHED'), 'x'), /número máximo de motoclubes/);
  });
  it('os outros erros seguem a mensagem do servidor', () => {
    assert.equal(apiErrorMessage(apiError(409, undefined, 'Você já é membro deste clube.'), 'x'), 'Você já é membro deste clube.');
    assert.equal(apiErrorMessage({ response: { data: { message: ['a', 'b'] } } }, 'x'), 'a b');
    assert.equal(apiErrorMessage({}, 'padrão'), 'padrão');
  });
});
