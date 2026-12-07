import type { KeyValueStorage } from './storage';

const KEY = 'rasttro:pendingInvite';

/** Guarda o código do convite antes de ir para o login, para aceitá-lo quando a pessoa voltar. */
export function savePendingInvite(storage: KeyValueStorage, code: string): void {
  storage.setItem(KEY, code);
}

/** Existe um convite esperando por este código? Não apaga (o React em modo estrito lê mais de uma vez). */
export function hasPendingInvite(storage: KeyValueStorage, code: string): boolean {
  return storage.getItem(KEY) === code;
}

export function clearPendingInvite(storage: KeyValueStorage): void {
  storage.removeItem(KEY);
}
