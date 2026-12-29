/// <reference types="node" />
// Roda com `node --test` (Node 23.6+ executa TypeScript sem build).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCreateClubBody, NEW_ORGANIZATION, whatsappError } from './create-club.ts';

const form = { clubName: 'Ferro de Ombro MC', fullName: 'Ana Souza', orgId: NEW_ORGANIZATION, whatsapp: ' (62) 98888-7777 ' };

describe('buildCreateClubBody (criar clube)', () => {
  it('empresa nova: manda o WhatsApp; nome igual ao da conta não precisa ir', () => {
    assert.deepEqual(buildCreateClubBody({ ...form, clubName: '  Ferro de Ombro MC ' }, 'Ana Souza'), {
      clubName: 'Ferro de Ombro MC',
      whatsapp: '(62) 98888-7777',
    });
  });
  it('empresa que já existe: manda só ela', () => {
    assert.deepEqual(buildCreateClubBody({ ...form, orgId: 'o1' }, 'Ana Souza'), {
      clubName: 'Ferro de Ombro MC',
      orgId: 'o1',
    });
  });
  it('manda o nome de integrante quando a pessoa mudou', () => {
    assert.equal(buildCreateClubBody({ ...form, fullName: ' Aninha ' }, 'Ana Souza').fullName, 'Aninha');
  });
  it('nome de integrante vazio: o servidor usa o nome da conta', () => {
    assert.equal('fullName' in buildCreateClubBody({ ...form, fullName: '   ' }, 'Ana Souza'), false);
  });
});

describe('whatsappError', () => {
  it('pede DDD e número', () => {
    assert.equal(whatsappError('(62) 98888-7777'), null);
    assert.equal(whatsappError('6232221111'), null);
    assert.match(whatsappError('98888-7777') ?? '', /DDD/);
    assert.match(whatsappError('') ?? '', /DDD/);
  });
});
