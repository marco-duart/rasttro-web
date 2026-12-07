import { Navigate } from 'react-router';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { AuthLayout } from './AuthLayout';
import { maaxisAuth } from '../../auth/maaxis';
import { clearSignedOut, wasSignedOut } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { Button } from '../../design-system/Button';
import { useAuthStore } from '../../stores/auth.store';

/**
 * `/entrar`: não tem formulário nem senha. Entrar e criar conta acontecem na tela da Maaxis.
 * É para onde se volta depois de "Sair" e o destino do link "Entrar" das páginas públicas.
 */
export function SignedOutPage() {
  const status = useAuthStore((s) => s.status);
  const left = wasSignedOut(sessionStore());

  if (status === 'signedIn') return <Navigate to="/" replace />;

  const go = (action: () => Promise<void>) => {
    clearSignedOut(sessionStore());
    void action();
  };

  return (
    <AuthLayout
      title={left ? 'Você saiu' : 'Entrar no Rasttro'}
      subtitle={left ? 'Até a próxima!' : 'Use a sua conta Maaxis, a mesma de outros sistemas da Maaxis.'}
    >
      <Stack gap="3">
        <Button fullWidth onClick={() => go(() => maaxisAuth.login('/'))}>
          Entrar
        </Button>
        <Button variant="secondary" fullWidth onClick={() => go(() => maaxisAuth.signup('/criar-clube'))}>
          Criar meu clube
        </Button>
        <p className={css({ textStyle: 'caption', color: 'text.muted', textAlign: 'center' })}>
          Use a sua conta Maaxis. Se ainda não tem, crie na próxima tela.
        </p>
      </Stack>
    </AuthLayout>
  );
}
