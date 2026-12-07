import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Center } from 'styled-system/jsx';
import { decideGuard } from '../auth/guard';
import { maaxisAuth } from '../auth/maaxis';
import { sessionStore } from '../auth/storage';
import { wasSignedOut } from '../auth/signed-out-flag';
import { Spinner } from '../design-system/Spinner';
import { useAuthStore } from '../stores/auth.store';
import { SessionProblem } from './auth/SessionProblem';

/**
 * Guarda das telas que precisam de login. Sem sessão, leva para a entrada do Maaxis e volta para esta mesma tela;
 * logo depois de "Sair", mostra "Você saiu" em vez de pedir o login de novo.
 */
export function RequireAuth() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();
  const action = decideGuard(status, status === 'signedOut' && wasSignedOut(sessionStore()));
  const started = useRef(false);

  useEffect(() => {
    if (action !== 'login' || started.current) return; // o modo estrito roda o efeito duas vezes: um redirecionamento só
    started.current = true;
    maaxisAuth.login(`${location.pathname}${location.search}`).catch(() => {
      started.current = false;
      useAuthStore.getState().setStatus('unavailable');
    });
  }, [action, location.pathname, location.search]);

  switch (action) {
    case 'allow':
      return <Outlet />;
    case 'signed-out-page':
      return <Navigate to="/entrar" replace />;
    case 'disabled':
    case 'unavailable':
      return <SessionProblem kind={action} />;
    case 'wait':
    case 'login':
      return (
        <Center minH="100dvh">
          <Spinner size={32} />
        </Center>
      );
  }
}
