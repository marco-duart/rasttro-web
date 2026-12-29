interface ApiErrorBody {
  message?: string | string[];
  code?: string;
}

function bodyOf(error: unknown): ApiErrorBody | undefined {
  return (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data;
}

/** Código de erro do servidor (`UNAUTHENTICATED`, `ACCOUNT_DISABLED`, `CLUB_LIMIT_REACHED`...), quando houver. */
export function apiErrorCode(error: unknown): string | undefined {
  const code = bodyOf(error)?.code;
  return typeof code === 'string' ? code : undefined;
}

export function apiErrorStatus(error: unknown): number | undefined {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  return typeof status === 'number' ? status : undefined;
}

const PLAN_CODES = ['PLAN_LIMIT', 'ORG_SUSPENDED'];

/** O plano ou a situação da empresa barrou a ação: a tela sempre precisa dizer. */
export function isPlanError(error: unknown): boolean {
  return PLAN_CODES.includes(apiErrorCode(error) ?? '');
}

/** Textos fixos para os erros de conta e de login (a mensagem do servidor é técnica demais para esses casos). */
const CODE_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: 'Sua sessão acabou. Entre de novo para continuar.',
  ACCOUNT_DISABLED: 'Esta conta está desativada. Fale com o suporte da Maaxis se achar que é um engano.',
  MAAXIS_UNAVAILABLE: 'A entrada com a conta Maaxis está fora do ar neste momento. Tente de novo em instantes.',
  CLUB_LIMIT_REACHED: 'Você já criou o número máximo de motoclubes permitido por conta.',
};

export function apiErrorMessage(error: unknown, fallback: string): string {
  const code = apiErrorCode(error);
  if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code];
  const message = bodyOf(error)?.message;
  if (Array.isArray(message)) return message.join(' ');
  return message ?? (error instanceof Error ? error.message : fallback);
}
