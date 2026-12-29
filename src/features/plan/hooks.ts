import { useCurrentClub } from '../clubs/hooks';
import { allowsModule, type ExclusiveModule } from '../../lib/plan';

export function useClubPlan() {
  return useCurrentClub().data?.subscription;
}

export function useAllowsModule(module: ExclusiveModule): boolean {
  return allowsModule(useClubPlan(), module);
}
