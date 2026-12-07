/** Caminhos que nunca servem de destino depois do login (evitam laço de redirecionamento). */
const BLOCKED = ['/auth/callback'];

/**
 * Só aceita caminhos internos do próprio site. Qualquer outra coisa (endereço de outro site, `//`, barra invertida)
 * vira `/`, para o "voltar para onde eu estava" nunca levar a pessoa para fora.
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string') return '/';
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  if (BLOCKED.some((path) => value === path || value.startsWith(`${path}?`) || value.startsWith(`${path}/`))) return '/';
  return value;
}
