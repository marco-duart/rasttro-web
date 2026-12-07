import { create } from 'zustand';
import type { AuthUser } from '../api/types';

/**
 * - `loading`: ainda descobrindo se há alguém logado.
 * - `signedOut`: ninguém logado.
 * - `signedIn`: logado; `user` vem do `GET /auth/me`.
 * - `disabled`: a conta Maaxis foi suspensa ou excluída.
 * - `unavailable`: não foi possível confirmar o login agora (Maaxis fora do ar ou sem rede).
 */
export type SessionStatus = 'loading' | 'signedOut' | 'signedIn' | 'disabled' | 'unavailable';

interface AuthState {
  status: SessionStatus;
  /** Quem está logado. Os tokens ficam com o `oidc-client-ts`, nunca aqui. */
  user: AuthUser | null;
  setStatus: (status: SessionStatus) => void;
  setSignedIn: (user: AuthUser) => void;
  setUser: (user: AuthUser) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  user: null,
  setStatus: (status) => set(status === 'signedIn' ? { status } : { status, user: null }),
  setSignedIn: (user) => set({ status: 'signedIn', user }),
  setUser: (user) => set({ user }),
}));
