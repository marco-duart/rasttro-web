export interface CreateClubForm {
  clubName: string;
  fullName: string;
}

export interface CreateClubBody {
  clubName: string;
  fullName?: string;
}

/**
 * Corpo do `POST /clubs`. O nome como integrante só vai quando a pessoa mudou o que veio da conta Maaxis;
 * sem ele o servidor usa o nome da conta.
 */
export function buildCreateClubBody(form: CreateClubForm, accountName: string): CreateClubBody {
  const clubName = form.clubName.trim();
  const fullName = form.fullName.trim();
  return fullName && fullName !== accountName.trim() ? { clubName, fullName } : { clubName };
}
