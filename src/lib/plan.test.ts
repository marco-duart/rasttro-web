/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ClubPlan } from '../api/types.ts';
import { allowsModule, exclusiveItems, isMemberLimitReached, memberUsage, planLabel, supportUrl } from './plan.ts';

const FREE: ClubPlan = {
  currentPeriodEnd: null,
  organizationId: 'o1',
  suspended: false,
  paid: false,
  plan: { key: 'gratuito', name: 'Gratuito', moduleKeys: ['core', 'prospects', 'meetings'], memberLimit: 20 },
};
const PAID: ClubPlan = {
  ...FREE,
  currentPeriodEnd: '2027-01-31T15:00:00.000Z',
  paid: true,
  plan: {
    key: 'suporte-axis',
    name: 'Suporte Essencial',
    moduleKeys: ['core', 'prospects', 'meetings', 'finance', 'convoys', 'chapters'],
    memberLimit: null,
  },
};

describe('plano do clube', () => {
  it('gratuito trava os três módulos exclusivos; o Suporte libera', () => {
    assert.deepEqual(exclusiveItems(FREE).map((i) => [i.label, i.enabled]), [['Financeiro', false], ['Comboios', false], ['Regionais', false]]);
    assert.ok(exclusiveItems(PAID).every((i) => i.enabled));
  });
  it('sem saber o plano não trava nada', () => {
    assert.equal(allowsModule(undefined, 'finance'), true);
    assert.equal(isMemberLimitReached(undefined, 50), false);
  });
  it('rótulo e uso de membros', () => {
    assert.equal(planLabel(FREE), 'Gratuito');
    assert.equal(planLabel(PAID), 'Suporte Essencial até 31/01/2027');
    assert.equal(memberUsage(FREE, 12), '12 de 20');
    assert.equal(memberUsage(PAID, 48), '48, sem limite');
  });
  it('limite de membros só no gratuito', () => {
    assert.equal(isMemberLimitReached(FREE, 19), false);
    assert.equal(isMemberLimitReached(FREE, 20), true);
    assert.equal(isMemberLimitReached(PAID, 500), false);
  });
  it('a conversa leva o nome do clube', () => {
    assert.match(decodeURIComponent(supportUrl('Lobos MC', false)), /motoclube Lobos MC e quero conhecer o Suporte Axis/);
    assert.match(decodeURIComponent(supportUrl('Lobos MC', true)), /preciso de ajuda/);
  });
});
