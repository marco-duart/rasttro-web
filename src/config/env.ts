function requireEnv(key: string): string {
  const value = import.meta.env[key];
  if (!value) {
    throw new Error(
      `Variável de ambiente "${key}" não definida. Copie ".env.example" para ".env.local" e preencha "${key}".`,
    );
  }
  return value;
}

export const env = {
  VITE_API_URL: requireEnv('VITE_API_URL'),
  /** Endereço do login único Maaxis (emissor). */
  VITE_MAAXIS_ISSUER: requireEnv('VITE_MAAXIS_ISSUER'),
  /** Identificação deste site no login único. */
  VITE_MAAXIS_CLIENT_ID: requireEnv('VITE_MAAXIS_CLIENT_ID'),
  /** Endereço do portal "Minha conta Maaxis" (usado quando a API não devolve `portalUrl`). */
  VITE_MAAXIS_PORTAL_URL: requireEnv('VITE_MAAXIS_PORTAL_URL'),
};
