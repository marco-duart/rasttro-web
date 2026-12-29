import type { FieldErrors, FieldValues, Path, UseFormRegister } from 'react-hook-form';
import { css } from 'styled-system/css';
import { Field } from '../../design-system/Field';
import { Input } from '../../design-system/Input';
import { Select } from '../../design-system/Select';
import { NEW_ORGANIZATION, ORG_TERMS_URL, whatsappError, type OrganizationForm } from './create-club';
import { useOrganizationCandidates } from './hooks';

interface OrganizationFieldsProps<T extends OrganizationForm & FieldValues> {
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  orgId: string;
}

/** De que empresa da Conta Maaxis é o clube: uma que a pessoa já tem ou uma nova. */
export function OrganizationFields<T extends OrganizationForm & FieldValues>({ register, errors, orgId }: OrganizationFieldsProps<T>) {
  const { data: candidates } = useOrganizationCandidates();
  const whatsappMessage = errors.whatsapp?.message;

  return (
    <>
      {candidates && candidates.length > 0 && (
        <Field label="Empresa na Conta Maaxis" htmlFor="orgId" hint="O plano é da empresa e vale para todos os aplicativos dela.">
          <Select id="orgId" {...register('orgId' as Path<T>)}>
            <option value={NEW_ORGANIZATION}>Criar uma nova para o clube</option>
            {candidates.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {orgId === NEW_ORGANIZATION && (
        <>
          <Field
            label="WhatsApp do clube"
            htmlFor="whatsapp"
            error={typeof whatsappMessage === 'string' ? whatsappMessage : undefined}
            hint="Com DDD. É o contato do clube na Conta Maaxis."
            required
          >
            <Input
              id="whatsapp"
              type="tel"
              autoComplete="tel"
              placeholder="(62) 99999-0000"
              {...register('whatsapp' as Path<T>, { validate: (value) => whatsappError(value) ?? true })}
            />
          </Field>
          <p className={css({ textStyle: 'caption', color: 'text.muted' })}>
            Ao continuar, você cria a empresa do clube na Conta Maaxis e aceita os{' '}
            <a href={ORG_TERMS_URL} target="_blank" rel="noopener noreferrer" className={css({ color: 'brand', textDecoration: 'underline' })}>
              Termos de Uso da empresa
            </a>
            .
          </p>
        </>
      )}
    </>
  );
}
