import { isMemberLimitReached } from '../../lib/plan';
import { useMembers } from '../members/hooks';
import { useClubPlan } from './hooks';
import { PlanNotice } from './PlanNotice';

/** Aparece quando o clube ocupou todas as vagas de membro do plano. */
export function MemberLimitNotice() {
  const plan = useClubPlan();
  const { data } = useMembers({ status: 'ACTIVE', pageSize: 1 });
  if (!isMemberLimitReached(plan, data?.meta.total)) return null;
  return (
    <PlanNotice title={`O plano gratuito vai até ${plan?.plan.memberLimit} membros ativos`}>
      O clube chegou ao limite. Ninguém perde o acesso; para entrar mais gente, libere membros sem limite com o Suporte Axis.
    </PlanNotice>
  );
}
