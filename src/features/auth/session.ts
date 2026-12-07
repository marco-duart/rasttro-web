import { maaxisAuth } from '../../auth/maaxis';
import { reconcileClubId, resolveSession } from '../../auth/bootstrap';
import { clearSignedOut } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { useAuthStore } from '../../stores/auth.store';
import { useClubStore } from '../../stores/club.store';
import { authApi } from './api';

let running: Promise<void> | null = null;
let watching = false;

async function run(): Promise<void> {
  const result = await resolveSession({ hasSession: () => maaxisAuth.hasSession(), fetchMe: authApi.me });
  if (result.status === 'signedIn') {
    const { currentClubId, setCurrentClubId } = useClubStore.getState();
    const valid = reconcileClubId(currentClubId, result.user);
    if (valid !== currentClubId) setCurrentClubId(valid);
    clearSignedOut(sessionStore()); // entrou de novo: o recado de "Você saiu" não vale mais
    useAuthStore.getState().setSignedIn(result.user);
  } else {
    useAuthStore.getState().setStatus(result.status);
  }
}

/**
 * Descobre quem está logado (tokens do Maaxis + `GET /auth/me`) e guarda no `auth.store`.
 * Chamadas simultâneas dividem a mesma execução (o modo estrito do React monta duas vezes).
 */
export function startSession(): Promise<void> {
  if (!watching) {
    watching = true;
    // Saiu em outra aba (ou a sessão foi encerrada): esta aba também deixa de mostrar dados da pessoa.
    maaxisAuth.onSignedOut(() => {
      if (useAuthStore.getState().status === 'signedIn') useAuthStore.getState().setStatus('signedOut');
    });
  }
  running ??= run().finally(() => {
    running = null;
  });
  return running;
}

/** Tenta de novo depois de "login indisponível". */
export function retrySession(): Promise<void> {
  useAuthStore.getState().setStatus('loading');
  return startSession();
}

/** Recarrega a conta e os clubes (depois de criar um clube ou aceitar um convite). */
export async function refreshMe(): Promise<void> {
  useAuthStore.getState().setUser(await authApi.me());
}
