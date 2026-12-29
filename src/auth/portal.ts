/** Página "Minha conta" do portal para este app: sem menu do portal nem assunto de empresa. */
export function accountPageUrl(portalUrl: string, clientId: string): string {
  return `${portalUrl.replace(/\/+$/, '')}/conta/${clientId}`;
}
