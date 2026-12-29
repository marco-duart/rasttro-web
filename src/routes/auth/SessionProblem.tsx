import { useNavigate } from 'react-router';
import { Ban, WifiOff } from 'lucide-react';
import { css } from 'styled-system/css';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../design-system/Button';
import { EmptyState } from '../../design-system/EmptyState';
import { maaxisAuth } from '../../auth/maaxis';
import { markSignedOut } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { retrySession } from '../../features/auth/session';
import { CONTACT_EMAIL } from '../legal/legalStyles';
import { useAuthStore } from '../../stores/auth.store';
import { useClubStore } from '../../stores/club.store';

/**
 * Telas de "não deu para continuar" da sessão: conta desativada (suspensa ou excluída) e login fora do ar.
 */
export function SessionProblem({ kind }: { kind: 'disabled' | 'unavailable' }) {
  const navigate = useNavigate();
  const setStatus = useAuthStore((s) => s.setStatus);

  const leave = () => {
    markSignedOut(sessionStore());
    useClubStore.getState().setCurrentClubId(null);
    // Encerra também a sessão no Maaxis; sem resposta, sai só deste navegador.
    maaxisAuth.logout().catch(async () => {
      await maaxisAuth.clearLocalSession().catch(() => undefined);
      setStatus('signedOut');
      navigate('/entrar', { replace: true });
    });
  };

  if (kind === 'disabled') {
    return (
      <AuthLayout title="Conta desativada">
        <EmptyState
          icon={<Ban size={32} />}
          title="Esta conta não pode entrar"
          description={`A conta foi suspensa ou excluída. Se você acha que é um engano, escreva para ${CONTACT_EMAIL}.`}
          action={
            <Button variant="secondary" onClick={leave} className={css({ mt: '2' })}>
              Sair
            </Button>
          }
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Não foi possível entrar">
      <EmptyState
        icon={<WifiOff size={32} />}
        title="A entrada está indisponível"
        description="Não conseguimos confirmar o seu login agora. Verifique a sua internet e tente de novo em instantes."
        action={
          <Button onClick={() => void retrySession()} className={css({ mt: '2' })}>
            Tentar de novo
          </Button>
        }
      />
    </AuthLayout>
  );
}
