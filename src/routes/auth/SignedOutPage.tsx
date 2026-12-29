import { Navigate } from 'react-router';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { AuthLayout } from './AuthLayout';
import { maaxisAuth } from '../../auth/maaxis';
import { clearSignedOut, removedAccount, wasSignedOut } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { Button } from '../../design-system/Button';
import { useAuthStore } from '../../stores/auth.store';

function heading(): { title: string; subtitle: string } {
  const removed = removedAccount(sessionStore());
  if (removed) {
    return {
      title: 'Conta excluída',
      subtitle: removed.loginDeleted
        ? 'Sua conta do Rasttro foi excluída, e o seu e-mail e senha também foram apagados.'
        : 'Sua conta do Rasttro foi excluída. O seu e-mail e senha continuam valendo onde mais você os usa.',
    };
  }
  if (wasSignedOut(sessionStore())) return { title: 'Você saiu', subtitle: 'Até a próxima!' };
  return { title: 'Entrar no Rasttro', subtitle: 'Use o seu e-mail e senha.' };
}

/**
 * `/entrar`: não tem formulário nem senha. Entrar e criar conta acontecem na tela de entrada do login único.
 * É para onde se volta depois de "Sair" e o destino do link "Entrar" das páginas públicas.
 */
export function SignedOutPage() {
  const status = useAuthStore((s) => s.status);
  const { title, subtitle } = heading();

  if (status === 'signedIn') return <Navigate to="/" replace />;

  const go = (action: () => Promise<void>) => {
    clearSignedOut(sessionStore());
    void action();
  };

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      <Stack gap="3">
        <Button fullWidth onClick={() => go(() => maaxisAuth.login('/'))}>
          Entrar
        </Button>
        <Button variant="secondary" fullWidth onClick={() => go(() => maaxisAuth.signup('/criar-clube'))}>
          Criar meu clube
        </Button>
        <p className={css({ textStyle: 'caption', color: 'text.muted', textAlign: 'center' })}>
          Se ainda não tem conta, crie na próxima tela. Você pode usar o mesmo e-mail e senha em outros aplicativos da
          M.A. Axis.
        </p>
      </Stack>
    </AuthLayout>
  );
}
