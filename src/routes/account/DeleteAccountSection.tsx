import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { maaxisAuth } from '../../auth/maaxis';
import { markAccountRemoved } from '../../auth/signed-out-flag';
import { sessionStore } from '../../auth/storage';
import { Button } from '../../design-system/Button';
import { Field } from '../../design-system/Field';
import { Input } from '../../design-system/Input';
import { Spinner } from '../../design-system/Spinner';
import { accountApi } from '../../features/account/api';
import { useCurrentUser, useLogout } from '../../features/auth/hooks';
import { apiErrorCode, apiErrorMessage } from '../../lib/errors';
import { useAuthStore } from '../../stores/auth.store';
import { legalLink, legalText } from '../legal/legalStyles';

const CONFIRMATION = 'EXCLUIR';
const SOLE_CLUB_ADMIN = 'SOLE_CLUB_ADMIN';

function DeleteAccountForm() {
  const user = useCurrentUser();
  const logout = useLogout();
  const [typed, setTyped] = useState('');
  const remove = useMutation({
    mutationFn: () => accountApi.delete({ confirmation: CONFIRMATION }),
    onSuccess: ({ accountDeleted }) => {
      markAccountRemoved(sessionStore(), accountDeleted);
      logout();
    },
  });
  const confirmed = typed.trim().toUpperCase() === CONFIRMATION;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (confirmed) remove.mutate();
  };

  return (
    <form onSubmit={submit} className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
      <p className={legalText}>
        Você está na conta {user?.email ?? user?.name}. A exclusão não pode ser desfeita. Se só você usa um clube, ninguém
        mais conseguirá entrar nele.
      </p>
      {user?.hasCompany && (
        <p className={legalText}>
          Excluir a conta do Rasttro não cancela o plano do clube nem apaga a empresa, que continua na Conta Maaxis.
        </p>
      )}
      <Field label={`Digite ${CONFIRMATION} para confirmar`} htmlFor="confirmation">
        <Input id="confirmation" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </Field>
      {remove.isError && (
        <Stack gap="1">
          <p role="alert" className={css({ textStyle: 'bodySm', color: 'danger' })}>
            {apiErrorMessage(remove.error, 'Não foi possível excluir sua conta. Tente de novo.')}
          </p>
          {apiErrorCode(remove.error) === SOLE_CLUB_ADMIN && (
            <Link className={legalLink} to="/cargos">
              Abrir Cargos e permissões
            </Link>
          )}
        </Stack>
      )}
      <Button type="submit" variant="danger" disabled={!confirmed} loading={remove.isPending || remove.isSuccess}>
        Excluir minha conta do Rasttro
      </Button>
    </form>
  );
}

/** A página é pública: sem login, oferece entrar e voltar para cá. */
export function DeleteAccountSection() {
  const status = useAuthStore((s) => s.status);

  if (status === 'loading') return <Spinner />;
  if (status === 'signedIn') return <DeleteAccountForm />;

  return (
    <Button onClick={() => void maaxisAuth.login('/excluir-conta')}>Entrar para excluir minha conta</Button>
  );
}
