import type { KeyValueStorage } from './storage';

const KEY = 'rasttro:signedOut';

/**
 * Recado que atravessa o "Sair": o logout leva a pessoa ao Core e de volta, e a memória do React se perde.
 * Com ele, ao voltar mostramos "Você saiu" em vez de jogar a pessoa direto na tela de entrada.
 */
export function markSignedOut(storage: KeyValueStorage): void {
  storage.setItem(KEY, '1');
}

export function wasSignedOut(storage: KeyValueStorage): boolean {
  return storage.getItem(KEY) === '1';
}

export function clearSignedOut(storage: KeyValueStorage): void {
  storage.removeItem(KEY);
}
