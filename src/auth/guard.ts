import type { SessionStatus } from '../stores/auth.store';

export type GuardAction =
  | 'wait' // ainda descobrindo
  | 'allow' // pode ver a tela
  | 'login' // sem sessão: vai para a entrada do Maaxis e volta para cá
  | 'signed-out-page' // acabou de sair: mostra "Você saiu" em vez de pedir login de novo
  | 'disabled'
  | 'unavailable';

/** O que uma rota protegida faz em cada situação da sessão. */
export function decideGuard(status: SessionStatus, justSignedOut: boolean): GuardAction {
  switch (status) {
    case 'loading':
      return 'wait';
    case 'signedIn':
      return 'allow';
    case 'disabled':
      return 'disabled';
    case 'unavailable':
      return 'unavailable';
    case 'signedOut':
      return justSignedOut ? 'signed-out-page' : 'login';
  }
}
