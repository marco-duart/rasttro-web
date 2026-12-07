import type { SessionStatus } from '../stores/auth.store';

export type InviteStep =
  | 'wait' // descobrindo se há login
  | 'offer-login' // sem login: "Entrar para aceitar" / "Criar conta para aceitar"
  | 'auto-accept' // acabou de voltar do login pelo botão do convite: aceita sozinho
  | 'confirm' // logado por conta própria: mostra o botão "Entrar no clube"
  | 'session-problem'; // conta desativada ou login fora do ar

/**
 * O convite só é aceito sozinho quando a pessoa clicou em "Entrar para aceitar" (o código ficou guardado):
 * quem já estava logado e só abriu o link confirma com um botão.
 */
export function decideInviteStep(status: SessionStatus, pendingForThisCode: boolean): InviteStep {
  switch (status) {
    case 'loading':
      return 'wait';
    case 'signedOut':
      return 'offer-login';
    case 'signedIn':
      return pendingForThisCode ? 'auto-accept' : 'confirm';
    case 'disabled':
    case 'unavailable':
      return 'session-problem';
  }
}
