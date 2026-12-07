import type { AuthUser } from '../api/types';
import { apiErrorCode, apiErrorStatus } from '../lib/errors.ts';

export interface SessionDeps {
  /** Há tokens guardados (renovando, se vencidos)? */
  hasSession(): Promise<boolean>;
  /** `GET /auth/me` */
  fetchMe(): Promise<AuthUser>;
}

export type SessionResult =
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: AuthUser }
  | { status: 'disabled' }
  | { status: 'unavailable' };

/**
 * Descobre em que pé está a sessão: sem tokens, sai direto; com tokens, pergunta ao servidor quem é a pessoa.
 * Conta suspensa/excluída (`ACCOUNT_DISABLED`) e Maaxis fora do ar (`MAAXIS_UNAVAILABLE`) têm telas próprias;
 * um `UNAUTHENTICATED` que sobrou aqui é sessão perdida (a renovação já foi tentada pelo cliente HTTP).
 */
export async function resolveSession(deps: SessionDeps): Promise<SessionResult> {
  try {
    if (!(await deps.hasSession())) return { status: 'signedOut' };
  } catch {
    return { status: 'unavailable' };
  }
  try {
    return { status: 'signedIn', user: await deps.fetchMe() };
  } catch (error) {
    const code = apiErrorCode(error);
    if (code === 'ACCOUNT_DISABLED') return { status: 'disabled' };
    if (code === 'UNAUTHENTICATED' || (apiErrorStatus(error) === 401 && code === undefined)) return { status: 'signedOut' };
    return { status: 'unavailable' };
  }
}

/** Só mantém como clube atual um clube em que a pessoa é membro (outra conta pode ter usado este navegador). */
export function reconcileClubId(currentClubId: string | null, user: AuthUser): string | null {
  if (!currentClubId) return null;
  return user.clubs.some(({ club }) => club.id === currentClubId) ? currentClubId : null;
}
