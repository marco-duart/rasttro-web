import { ExclusiveBadge } from '../../design-system/ExclusiveBadge';
import type { ExclusiveModule } from '../../lib/plan';
import { useAllowsModule } from './hooks';
import { PlanNotice } from './PlanNotice';

const TEXTS: Record<ExclusiveModule, string> = {
  finance: 'Mensalidades, caixa e cobranças do clube são liberados pelo Suporte Axis.',
  convoys: 'Montar comboios, com paradas, papéis e presença, é liberado pelo Suporte Axis.',
  chapters: 'Organizar o clube em regionais é liberado pelo Suporte Axis.',
};

/** Topo das telas de um módulo exclusivo. Some no clube que tem o módulo. */
export function ExclusiveNotice({ module }: { module: ExclusiveModule }) {
  if (useAllowsModule(module)) return null;
  return (
    <PlanNotice title="Disponível com o Suporte Axis" badge={<ExclusiveBadge />}>
      {TEXTS[module]} O que o clube já registrou continua aqui para consulta.
    </PlanNotice>
  );
}
