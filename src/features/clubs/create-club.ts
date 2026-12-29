export const ORG_TERMS_URL = 'https://www.ma-axis.com.br/termos-organizacao';

/** Valor do campo "De qual empresa é o clube?" quando a pessoa quer uma empresa nova. */
export const NEW_ORGANIZATION = '';

/** De que empresa da Conta Maaxis é o clube: uma que já existe ou uma nova, com o WhatsApp dela. */
export interface OrganizationForm {
  orgId: string;
  whatsapp: string;
}

export interface CreateClubForm extends OrganizationForm {
  clubName: string;
  fullName: string;
}

export interface OrganizationChoice {
  orgId?: string;
  whatsapp?: string;
}

export interface CreateClubBody extends OrganizationChoice {
  clubName: string;
  fullName?: string;
}

const MIN_WHATSAPP_DIGITS = 10;

export function buildOrganizationChoice({ orgId, whatsapp }: OrganizationForm): OrganizationChoice {
  return orgId === NEW_ORGANIZATION ? { whatsapp: whatsapp.trim() } : { orgId };
}

export function whatsappError(whatsapp: string): string | null {
  return whatsapp.replace(/\D/g, '').length >= MIN_WHATSAPP_DIGITS ? null : 'Informe o WhatsApp com DDD.';
}

/**
 * Corpo do `POST /clubs`. O nome como integrante só vai quando a pessoa mudou o que veio da conta Maaxis;
 * sem ele o servidor usa o nome da conta.
 */
export function buildCreateClubBody(form: CreateClubForm, accountName: string): CreateClubBody {
  const clubName = form.clubName.trim();
  const fullName = form.fullName.trim();
  return {
    clubName,
    ...(fullName && fullName !== accountName.trim() ? { fullName } : {}),
    ...buildOrganizationChoice(form),
  };
}
