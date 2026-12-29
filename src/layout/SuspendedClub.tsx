import { AlertTriangle } from 'lucide-react';
import { css } from 'styled-system/css';
import { EmptyState } from '../design-system/EmptyState';
import { useCurrentClub, useCurrentPermissions } from '../features/clubs/hooks';
import { PERMISSIONS } from '../lib/permissions';
import { supportUrl } from '../lib/plan';

/**
 * A M.A. Axis suspendeu a empresa do clube: a API não responde às telas do clube. Só quem administra lê sobre a
 * empresa; o integrante fala com a diretoria.
 */
export function SuspendedClub() {
  const { data: club } = useCurrentClub();
  const { has } = useCurrentPermissions();
  if (!club) return null;
  const manages = has(PERMISSIONS.SETTINGS_MANAGE);
  return (
    <EmptyState
      icon={<AlertTriangle size={32} />}
      title="Este clube está suspenso"
      description={
        manages
          ? 'A empresa do clube está suspensa na Conta Maaxis. Nada foi apagado. Fale com a M.A. Axis para voltar a usar.'
          : 'Nada foi apagado. Fale com a diretoria do clube.'
      }
      action={
        manages ? (
          <a
            href={supportUrl(club.name, true)}
            target="_blank"
            rel="noopener noreferrer"
            className={css({ color: 'brand', fontWeight: '600', textDecoration: 'underline' })}
          >
            Falar com a M.A. Axis
          </a>
        ) : undefined
      }
    />
  );
}
