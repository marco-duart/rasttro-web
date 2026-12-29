import type { ClubPlan } from '../api/types.ts';
import { formatDate } from './format.ts';

/** WhatsApp da M.A. Axis (contrato do Core, §9). */
const AXIS_WHATSAPP = '5562994069668';

/** Módulos que só os Suportes liberam (`plan.moduleKeys` do servidor). */
export type ExclusiveModule = 'finance' | 'convoys' | 'chapters';

const MODULE_LABELS: Record<ExclusiveModule, string> = {
  finance: 'Financeiro',
  convoys: 'Comboios',
  chapters: 'Regionais',
};

/** O plano libera este módulo? Sem saber o plano, deixa tentar: quem decide é o servidor. */
export function allowsModule(plan: ClubPlan | undefined, module: ExclusiveModule): boolean {
  return plan ? plan.plan.moduleKeys.includes(module) : true;
}

/** "Gratuito" ou "Suporte Essencial até 31/12/2026". */
export function planLabel({ plan, currentPeriodEnd }: ClubPlan): string {
  return currentPeriodEnd ? `${plan.name} até ${formatDate(currentPeriodEnd)}` : plan.name;
}

/** "12 de 20" ou "12, sem limite". */
export function memberUsage(plan: ClubPlan, active: number): string {
  const { memberLimit } = plan.plan;
  return memberLimit === null ? `${active}, sem limite` : `${active} de ${memberLimit}`;
}

export function isMemberLimitReached(plan: ClubPlan | undefined, active: number | undefined): boolean {
  const limit = plan?.plan.memberLimit;
  return typeof limit === 'number' && active !== undefined && active >= limit;
}

export interface PlanItem {
  module: ExclusiveModule;
  label: string;
  enabled: boolean;
}

export function exclusiveItems(plan: ClubPlan): PlanItem[] {
  return (Object.keys(MODULE_LABELS) as ExclusiveModule[]).map((module) => ({
    module,
    label: MODULE_LABELS[module],
    enabled: allowsModule(plan, module),
  }));
}

/** Conversa com a M.A. Axis já com o nome do clube e o assunto. */
export function supportUrl(clubName: string, paid: boolean): string {
  const text = paid
    ? `Olá! Sou do motoclube ${clubName} e preciso de ajuda com o Rasttro.`
    : `Olá! Sou do motoclube ${clubName} e quero conhecer o Suporte Axis para liberar mais no Rasttro.`;
  return `https://wa.me/${AXIS_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
