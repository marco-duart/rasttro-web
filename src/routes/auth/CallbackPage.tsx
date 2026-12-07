import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { css } from 'styled-system/css';
import { Center } from 'styled-system/jsx';
import { AlertTriangle } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { createCallbackRunner } from '../../auth/callback';
import { maaxisAuth } from '../../auth/maaxis';
import { Button } from '../../design-system/Button';
import { EmptyState } from '../../design-system/EmptyState';
import { Spinner } from '../../design-system/Spinner';
import { startSession } from '../../features/auth/session';

const finishLogin = createCallbackRunner({
  completeLogin: () => maaxisAuth.completeLogin(),
  startSession,
});

/** `/auth/callback`: a volta da tela de entrada do Maaxis. */
export function CallbackPage() {
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    finishLogin().then(
      (returnTo) => {
        if (alive) navigate(returnTo, { replace: true });
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [navigate]);

  if (!failed) {
    return (
      <Center minH="100dvh">
        <Spinner size={32} />
      </Center>
    );
  }

  return (
    <AuthLayout title="Não deu para entrar">
      <EmptyState
        icon={<AlertTriangle size={32} />}
        title="A entrada não foi concluída"
        description="Ela foi cancelada ou o link venceu. Tente de novo."
        action={
          <Button onClick={() => void maaxisAuth.login('/')} className={css({ mt: '2' })}>
            Entrar de novo
          </Button>
        }
      />
    </AuthLayout>
  );
}
