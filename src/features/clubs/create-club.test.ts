/// <reference types="node" />
// Roda com `node --test` (Node 23.6+ executa TypeScript sem build).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCreateClubBody } from './create-club.ts';

describe('buildCreateClubBody (criar clube)', () => {
  it('manda o nome do clube sem espaços sobrando; nome igual ao da conta não precisa ir', () => {
    assert.deepEqual(buildCreateClubBody({ clubName: '  Ferro de Ombro MC ', fullName: 'Ana Souza' }, 'Ana Souza'), {
      clubName: 'Ferro de Ombro MC',
    });
  });
  it('manda o nome de integrante quando a pessoa mudou', () => {
    assert.deepEqual(buildCreateClubBody({ clubName: 'Ferro de Ombro MC', fullName: ' Aninha ' }, 'Ana Souza'), {
      clubName: 'Ferro de Ombro MC',
      fullName: 'Aninha',
    });
  });
  it('nome de integrante vazio: o servidor usa o nome da conta', () => {
    assert.deepEqual(buildCreateClubBody({ clubName: 'Clube', fullName: '   ' }, 'Ana Souza'), { clubName: 'Clube' });
  });
});
