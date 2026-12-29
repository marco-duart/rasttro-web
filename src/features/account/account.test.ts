// Roda com `node --test` (Node 23.6+ executa TypeScript sem build).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { accountPageUrl } from '../../auth/portal.ts';
import { clearSignedOut, markAccountRemoved, removedAccount } from '../../auth/signed-out-flag.ts';
import type { KeyValueStorage } from '../../auth/storage.ts';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe('Minha conta', () => {
  it('abre a página do app no portal, nunca a raiz', () => {
    assert.equal(accountPageUrl('http://portal.test/', 'rasttro-web'), 'http://portal.test/conta/rasttro-web');
  });
});

describe('recado depois de excluir a conta', () => {
  it('guarda se o login também foi apagado e some quando a pessoa entra de novo', () => {
    const storage = memoryStorage();
    assert.equal(removedAccount(storage), null);
    markAccountRemoved(storage, true);
    assert.deepEqual(removedAccount(storage), { loginDeleted: true });
    markAccountRemoved(storage, false);
    assert.deepEqual(removedAccount(storage), { loginDeleted: false });
    clearSignedOut(storage);
    assert.equal(removedAccount(storage), null);
  });
});
