import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { css } from 'styled-system/css';
import { Flex } from 'styled-system/jsx';
import { useCurrentClub } from '../clubs/hooks';
import { supportUrl } from '../../lib/plan';

interface PlanNoticeProps {
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}

/** Aviso do que o plano gratuito não tem, com o caminho para falar com a M.A. Axis. */
export function PlanNotice({ title, badge, children }: PlanNoticeProps) {
  const { data: club } = useCurrentClub();
  if (!club) return null;

  return (
    <div role="status" className={css({ display: 'flex', gap: '3', p: '4', mb: '5', borderRadius: 'md', bg: 'warning.soft', textStyle: 'bodySm' })}>
      <Lock size={18} className={css({ flexShrink: 0, mt: '0.5', color: 'warning' })} />
      <Flex direction="column" gap="1.5" align="flex-start">
        <Flex align="center" gap="2" wrap="wrap">
          <strong>{title}</strong>
          {badge}
        </Flex>
        <span>{children}</span>
        <a
          href={supportUrl(club.name, club.subscription.paid)}
          target="_blank"
          rel="noopener noreferrer"
          className={css({ color: 'brand', fontWeight: '600', textDecoration: 'underline' })}
        >
          Falar com a M.A. Axis
        </a>
      </Flex>
    </div>
  );
}
