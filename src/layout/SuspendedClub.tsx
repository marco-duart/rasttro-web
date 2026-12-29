import { AlertTriangle } from 'lucide-react';
import { css } from 'styled-system/css';
import { EmptyState } from '../design-system/EmptyState';
import { useCurrentClub } from '../features/clubs/hooks';
import { supportUrl } from '../lib/plan';

/** A M.A. Axis suspendeu a empresa do clube na Conta Maaxis: a API não responde às telas do clube. */
export function SuspendedClub() {
  const { data: club } = useCurrentClub();
  if (!club) return null;
  return (
    <EmptyState
      icon={<AlertTriangle size={32} />}
      title="Este clube está suspenso"
      description="A empresa do clube está suspensa na Conta Maaxis. Nada foi apagado. Fale com a M.A. Axis para voltar a usar."
      action={
        <a
          href={supportUrl(club.name, true)}
          target="_blank"
          rel="noopener noreferrer"
          className={css({ color: 'brand', fontWeight: '600', textDecoration: 'underline' })}
        >
          Falar com a M.A. Axis
        </a>
      }
    />
  );
}
