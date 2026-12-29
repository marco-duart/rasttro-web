import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { css } from 'styled-system/css';
import { AuthLayout } from './AuthLayout';
import { buildCreateClubBody, NEW_ORGANIZATION, type CreateClubForm } from '../../features/clubs/create-club';
import { OrganizationFields } from '../../features/clubs/OrganizationFields';
import { useCreateClub } from '../../features/clubs/hooks';
import { useCurrentUser } from '../../features/auth/hooks';
import { Field } from '../../design-system/Field';
import { Input } from '../../design-system/Input';
import { Button } from '../../design-system/Button';
import { apiErrorMessage } from '../../lib/errors';

/** `/criar-clube`: a pessoa já está logada com a conta Maaxis e só informa o clube e de que empresa ele é. */
export function CreateClubPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const create = useCreateClub();
  const accountName = user?.name ?? '';
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateClubForm>({
    defaultValues: { clubName: '', fullName: accountName, orgId: NEW_ORGANIZATION, whatsapp: user?.phone ?? '' },
  });
  const orgId = useWatch({ control, name: 'orgId' });

  return (
    <AuthLayout
      title="Criar meu clube"
      subtitle="É grátis e sem prazo: membros, reuniões, eventos, comunicados e carteirinha digital."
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
        <OrganizationFields register={register} errors={errors} orgId={orgId} />
        {create.isError && (
          <p role="alert" className={css({ textStyle: 'bodySm', color: 'danger' })}>
            {apiErrorMessage(create.error, 'Não foi possível criar o clube. Tente de novo.')}
          </p>
        )}
        <Button type="submit" fullWidth loading={create.isPending}>
          Criar clube grátis
        </Button>
        <Button type="button" variant="ghost" fullWidth onClick={() => navigate('/selecionar-clube')}>
          Voltar
        </Button>
      </form>
    </AuthLayout>
  );
}
