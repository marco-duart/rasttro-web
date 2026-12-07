import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { maaxisAuth } from '../auth/maaxis';
import { recoverFromUnauthorized } from '../auth/recover';
import { useAuthStore } from '../stores/auth.store';
import { useClubStore } from '../stores/club.store';
import { toast } from '../stores/toast.store';
import { env } from '../config/env';
import { apiErrorCode, apiErrorMessage } from '../lib/errors';

export const http = axios.create({
  baseURL: `${env.VITE_API_URL}/api/v1`,
});

http.interceptors.request.use(async (config) => {
  const { currentClubId } = useClubStore.getState();

  const accessToken = await maaxisAuth.accessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (currentClubId && !config.headers.get('x-club-id')) {
    config.headers.set('x-club-id', currentClubId);
  }
  return config;
});

/** Sessão sem volta: esquece o login deste navegador e leva a pessoa para a entrada do Maaxis. */
function sessionLost() {
  useAuthStore.getState().setStatus('signedOut');
  void maaxisAuth
    .clearLocalSession()
    .then(() => maaxisAuth.login())
    .catch(() => undefined);
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;
    const code = apiErrorCode(error);

    // 401: renova o acesso uma vez e repete a chamada; se não houver como, volta para o login.
    if (status === 401 && original && !original._retry) {
      original._retry = true;
      const token = await recoverFromUnauthorized(code, {
        renew: () => maaxisAuth.renewAccessToken(),
        onSessionLost: sessionLost,
        onAccountDisabled: () => useAuthStore.getState().setStatus('disabled'),
      });
      if (token) {
        original.headers.set('Authorization', `Bearer ${token}`);
        return http(original);
      }
    }

    // Maaxis fora do ar: aviso claro (na abertura do site, a própria tela de espera já explica).
    if (status === 503 && code === 'MAAXIS_UNAVAILABLE' && useAuthStore.getState().status === 'signedIn') {
      toast.error(apiErrorMessage(error, 'Tente de novo em instantes.'));
    }

    // Membro desligado (ou inativo/suspenso) no meio da sessão: sai do clube e volta para a escolha de clube,
    // onde ele aparece como "Acesso encerrado".
    if (
      status === 403 &&
      code === 'MEMBER_INACTIVE' &&
      typeof window !== 'undefined' &&
      window.location.pathname !== '/selecionar-clube'
    ) {
      useClubStore.getState().setCurrentClubId(null);
      window.location.href = '/selecionar-clube';
    }

    return Promise.reject(error);
  },
);
