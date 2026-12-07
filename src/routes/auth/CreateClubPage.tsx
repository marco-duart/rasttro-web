import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { css } from 'styled-system/css';
import { AuthLayout } from './AuthLayout';
import { buildCreateClubBody } from '../../features/clubs/create-club';
import { useCreateClub } from '../../features/clubs/hooks';
import { useCurrentUser } from '../../features/auth/hooks';
import { Field } from '../../design-system/Field';
import { Input } from '../../design-system/Input';
import { Button } from '../../design-system/Button';
import { apiErrorMessage } from '../../lib/errors';

interface FormValues {
  clubName: string;
  fullName: string;
}

/** `/criar-clube`: a pessoa já está logada com a conta Maaxis e só informa o nome do clube. */
export function CreateClubPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const create = useCreateClub();
  const accountName = user?.name ?? '';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { clubName: '', fullName: accountName } });

  return (
    <AuthLayout
      title="Criar meu clube"
      subtitle="60 dias grátis para organizar tudo: membros, financeiro, reuniões, eventos e comboios."
    >
      <form
        onSubmit={handleSubmit((values) =>
          create.mutate(buildCreateClubBody(values, accountName), { onSuccess: () => navigate('/', { replace: true }) }),
        )}
        className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}
      >
        <Field label="Nome do motoclube" htmlFor="clubName" error={errors.clubName?.message} required>
          <Input
            id="clubName"
            placeholder="Ferro de Ombro MC"
            {...register('clubName', { validate: (v) => v.trim().length >= 2 || 'Informe o nome do clube.' })}
          />
        </Field>
        <Field
          label="Seu nome no clube"
          htmlFor="fullName"
          error={errors.fullName?.message}
          hint="Como você vai aparecer na lista de integrantes. Já preenchemos com o nome da sua conta Maaxis."
          required
        >
          <Input
            id="fullName"
            autoComplete="name"
            {...register('fullName', { validate: (v) => v.trim().length >= 2 || 'Informe o seu nome.' })}
          />
        </Field>
        {create.isError && (
          <p role="alert" className={css({ textStyle: 'bodySm', color: 'danger' })}>
            {apiErrorMessage(create.error, 'Não foi possível criar o clube. Tente de novo.')}
          </p>
        )}
        <Button type="submit" fullWidth loading={create.isPending}>
          Criar clube e começar os 60 dias grátis
        </Button>
        <Button type="button" variant="ghost" fullWidth onClick={() => navigate('/selecionar-clube')}>
          Voltar
        </Button>
      </form>
    </AuthLayout>
  );
}
