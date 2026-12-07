import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { maaxisAuth } from '../../auth/maaxis';
import { markSignedOut } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { useAuthStore } from '../../stores/auth.store';
import { useClubStore } from '../../stores/club.store';

export function useCurrentUser() {
  return useAuthStore((s) => s.user);
}

/** Clubes em que a pessoa é integrante: já vêm do `GET /auth/me` do primeiro acesso. */
export function useMyClubs() {
  const clubs = useAuthStore((s) => s.user?.clubs);
  const loading = useAuthStore((s) => s.status === 'loading');
  return { data: clubs, isLoading: loading };
}

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return () => {
    markSignedOut(sessionStore());
    useClubStore.getState().setCurrentClubId(null);
    queryClient.clear();
    // Encerra a sessão no Maaxis e volta para o site; se o Maaxis não responder, sai só deste navegador.
    maaxisAuth.logout().catch(async () => {
      await maaxisAuth.clearLocalSession().catch(() => undefined);
      useAuthStore.getState().setStatus('signedOut');
      navigate('/entrar', { replace: true });
    });
  };
}
