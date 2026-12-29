import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clubsApi } from './api';
import { useClubStore } from '../../stores/club.store';
import { toast } from '../../stores/toast.store';
import { apiErrorMessage } from '../../lib/errors';
import { refreshMe } from '../auth/session';

export function useCurrentClub() {
  const currentClubId = useClubStore((s) => s.currentClubId);
  return useQuery({
    queryKey: ['clubs', 'current', currentClubId],
    queryFn: clubsApi.current,
    enabled: Boolean(currentClubId),
    staleTime: 60_000,
  });
}

export function useCurrentPermissions() {
  const currentClubId = useClubStore((s) => s.currentClubId);
  const query = useQuery({
    queryKey: ['clubs', 'current', 'permissions', currentClubId],
    queryFn: clubsApi.currentPermissions,
    enabled: Boolean(currentClubId),
    staleTime: 60_000,
  });
  const permissions = new Set(query.data?.permissions ?? []);
  return {
    ...query,
    has: (...keys: string[]) => keys.some((k) => permissions.has(k)),
  };
}

export function useChapters() {
  return useQuery({ queryKey: ['chapters'], queryFn: clubsApi.listChapters });
}

export function useUpdateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clubsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clubs', 'current'] });
      toast.success('Configurações do clube atualizadas.');
    },
  });
}

export function useBrandingImage(kind: 'logo' | 'cover') {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['clubs', 'current'] });
  return {
    set: useMutation({
      mutationFn: (publicId: string) => clubsApi.setBrandingImage(kind, publicId),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: () => clubsApi.removeBrandingImage(kind), onSuccess: refresh }),
  };
}

export function useUpdatePaymentSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clubsApi.updatePaymentSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clubs', 'current'] });
      toast.success('Dados de pagamento atualizados. A diretoria foi avisada por e-mail.');
    },
    onError: (error) => toast.error(apiErrorMessage(error, 'Não foi possível salvar.')),
  });
}

export function useCreateChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clubsApi.createChapter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chapters'] });
      toast.success('Regional criado.');
    },
  });
}

export function useUpdateChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & Parameters<typeof clubsApi.updateChapter>[1]) =>
      clubsApi.updateChapter(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chapters'] });
      toast.success('Regional atualizado.');
    },
  });
}

export function useRemoveChapter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clubsApi.removeChapter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chapters'] });
      toast.success('Regional removido.');
    },
  });
}

/** Cria o motoclube da pessoa logada e já entra nele. */
export function useCreateClub() {
  return useMutation({
    mutationFn: clubsApi.create,
    onSuccess: async ({ club }) => {
      await refreshMe().catch(() => undefined); // a lista de clubes do menu; o clube novo já foi criado
      useClubStore.getState().setCurrentClubId(club.id);
      toast.success(`Clube "${club.name}" criado! Bem-vindo ao Rasttro.`);
    },
  });
}

/** Empresas da Conta Maaxis que a pessoa administra e que ainda não têm clube. */
export function useOrganizationCandidates() {
  return useQuery({ queryKey: ['clubs', 'organizations'], queryFn: clubsApi.organizations });
}

/** Clube antigo, criado antes de o Rasttro fazer parte da Conta Maaxis: ganha a empresa dele. */
export function useLinkOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clubsApi.linkOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clubs'] });
      toast.success('Clube ligado à Conta Maaxis.');
    },
  });
}
