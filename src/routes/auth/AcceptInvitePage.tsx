import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Ban } from 'lucide-react';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { AuthLayout } from './AuthLayout';
import { SessionProblem } from './SessionProblem';
import { decideInviteStep } from '../../auth/invite-flow';
import { maaxisAuth } from '../../auth/maaxis';
import { clearPendingInvite, hasPendingInvite, savePendingInvite } from '../../auth/pending-invite';
import { sessionStore } from '../../auth/storage';
import { Field } from '../../design-system/Field';
import { Input } from '../../design-system/Input';
import { Button } from '../../design-system/Button';
import { Spinner } from '../../design-system/Spinner';
import { EmptyState } from '../../design-system/EmptyState';
import { refreshMe } from '../../features/auth/session';
import { invitesApi } from '../../features/invites/api';
import { apiErrorMessage } from '../../lib/errors';
import { useAuthStore } from '../../stores/auth.store';
import { useClubStore } from '../../stores/club.store';
import { toast } from '../../stores/toast.store';

interface FormValues {
  fullName: string;
}

export function AcceptInvitePage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const autoStarted = useRef(false);

  const preview = useQuery({
    queryKey: ['invites', 'preview', code],
    queryFn: () => invitesApi.preview(code),
    retry: false,
  });

  const step = decideInviteStep(status, hasPendingInvite(sessionStore(), code));
  const { register, handleSubmit } = useForm<FormValues>({ values: { fullName: user?.name ?? '' } });

  const accept = useMutation({
    mutationFn: (fullName?: string) => invitesApi.accept(code, fullName ? { fullName } : {}),
    onSuccess: async ({ club }) => {
      clearPendingInvite(sessionStore());
      await refreshMe().catch(() => undefined);
      useClubStore.getState().setCurrentClubId(club.id);
      toast.success(`Você entrou em ${club.name}. Bem-vindo!`);
      navigate('/', { replace: true });
    },
    onError: () => clearPendingInvite(sessionStore()),
  });

  // Voltou do login pelo botão "Entrar para aceitar": aceita sozinho, uma vez (o modo estrito roda o efeito duas vezes).
  const readyToAccept = step === 'auto-accept' && Boolean(preview.data);
  useEffect(() => {
    if (!readyToAccept || autoStarted.current) return;
    autoStarted.current = true;
    accept.mutate(undefined);
  }, [readyToAccept, accept]);

  const goToLogin = (mode: 'login' | 'signup') => {
    savePendingInvite(sessionStore(), code);
    const returnTo = `/convite/${encodeURIComponent(code)}`;
    void (mode === 'signup' ? maaxisAuth.signup(returnTo) : maaxisAuth.login(returnTo));
  };

  if (preview.isLoading) {
    return (
      <AuthLayout title="Convite">
        <Spinner />
      </AuthLayout>
    );
  }

  if (preview.isError || !preview.data) {
    return (
      <AuthLayout title="Convite">
        <EmptyState icon={<Ban size={32} />} title="Convite inválido ou expirado" description="Peça um novo convite à diretoria do clube." />
      </AuthLayout>
    );
  }

  if (step === 'session-problem') return <SessionProblem kind={status === 'disabled' ? 'disabled' : 'unavailable'} />;

  const account = user?.email ?? user?.name;
  const { club, chapter, roleOnAccept } = preview.data;
  const details = [chapter?.name, roleOnAccept ? `cargo: ${roleOnAccept}` : null].filter(Boolean).join(' · ');

  return (
    <AuthLayout title={`Entrar em ${club.name}`} subtitle={details || 'Aceite o convite para fazer parte do clube.'}>
      {accept.isError && (
        <Stack gap="3" className={css({ mb: '4' })}>
          <p role="alert" className={css({ textStyle: 'bodySm', color: 'danger' })}>
            {apiErrorMessage(accept.error, 'Não foi possível aceitar o convite. Tente de novo.')}
          </p>
          <Button variant="secondary" fullWidth onClick={() => navigate('/selecionar-clube')}>
            Ver meus clubes
          </Button>
        </Stack>
      )}

      {(step === 'wait' || step === 'auto-accept') && !accept.isError && <Spinner />}

      {step === 'offer-login' && (
        <Stack gap="3">
          <p className={css({ textStyle: 'bodySm', color: 'text.muted' })}>
            Para aceitar, entre com o seu e-mail e senha. Se ainda não tem conta, crie na próxima tela: é grátis e leva um minuto.
          </p>
          <Button fullWidth onClick={() => goToLogin('login')}>
            Entrar para aceitar
          </Button>
          <Button variant="secondary" fullWidth onClick={() => goToLogin('signup')}>
            Criar conta para aceitar
          </Button>
        </Stack>
      )}

      {step === 'confirm' && (
        <form
          onSubmit={handleSubmit(({ fullName }) => accept.mutate(fullName.trim() || undefined))}
          className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}
        >
          <Field
            label="Seu nome no clube"
            htmlFor="fullName"
            hint={account ? `Você está entrando com a conta ${account}.` : undefined}
          >
            <Input id="fullName" autoComplete="name" {...register('fullName')} />
          </Field>
          <Button type="submit" fullWidth loading={accept.isPending}>
            Entrar no clube
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
