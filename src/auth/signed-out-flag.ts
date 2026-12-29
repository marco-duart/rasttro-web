import type { KeyValueStorage } from './storage';

const KEY = 'rasttro:signedOut';
const REMOVED_KEY = 'rasttro:accountRemoved';
const LOGIN_DELETED = 'login-deleted';
const LOGIN_KEPT = 'login-kept';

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
  storage.removeItem(REMOVED_KEY);
}

/** Quem acabou de excluir a conta precisa ler, na volta, se o e-mail e a senha também foram apagados. */
export function markAccountRemoved(storage: KeyValueStorage, loginDeleted: boolean): void {
  storage.setItem(REMOVED_KEY, loginDeleted ? LOGIN_DELETED : LOGIN_KEPT);
}

/** `null` = não houve exclusão; senão, se o login também foi apagado. */
export function removedAccount(storage: KeyValueStorage): { loginDeleted: boolean } | null {
  const value = storage.getItem(REMOVED_KEY);
  return value === null ? null : { loginDeleted: value === LOGIN_DELETED };
}
