import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { css } from 'styled-system/css';
import { Flex, Grid } from 'styled-system/jsx';
import { Badge } from '../../design-system/Badge';
import { Button } from '../../design-system/Button';
import { Card } from '../../design-system/Card';
import { Dialog } from '../../design-system/Dialog';
import { ExclusiveBadge } from '../../design-system/ExclusiveBadge';
import { useCurrentUser } from '../../features/auth/hooks';
import { buildOrganizationChoice, NEW_ORGANIZATION, type OrganizationForm } from '../../features/clubs/create-club';
import { useLinkOrganization } from '../../features/clubs/hooks';
import { OrganizationFields } from '../../features/clubs/OrganizationFields';
import { useMembers } from '../../features/members/hooks';
import { env } from '../../config/env';
import { apiErrorMessage } from '../../lib/errors';
import { exclusiveItems, memberUsage, planLabel, supportUrl } from '../../lib/plan';
import type { Club } from '../../api/types';

const itemBox = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '1',
  p: '3',
  borderRadius: 'md',
  bg: 'surface.elevated',
});
const itemLabel = css({ textStyle: 'caption', color: 'text.muted' });
const linkStyle = css({ color: 'brand', fontSize: '14px', textDecoration: 'underline' });

function LinkOrganizationDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useCurrentUser();
  const link = useLinkOrganization();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<OrganizationForm>({ defaultValues: { orgId: NEW_ORGANIZATION, whatsapp: user?.phone ?? '' } });
  const orgId = useWatch({ control, name: 'orgId' });

  return (
    <Dialog open={open} onClose={onClose} title="Ligar o clube à Conta Maaxis">
      <form
        onSubmit={handleSubmit((values) => link.mutate(buildOrganizationChoice(values), { onSuccess: onClose }))}
        className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}
      >
        <OrganizationFields register={register} errors={errors} orgId={orgId} />
        {link.isError && (
          <p role="alert" className={css({ textStyle: 'bodySm', color: 'danger' })}>
            {apiErrorMessage(link.error, 'Não foi possível ligar o clube. Tente de novo.')}
          </p>
        )}
        <Flex justify="flex-end" gap="2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={link.isPending}>
            Ligar
          </Button>
        </Flex>
      </form>
    </Dialog>
  );
}

/** Plano do clube e o que ele libera. O Suporte é contratado para a empresa e vale para todos os aplicativos dela. */
export function PlanCard({ club }: { club: Club }) {
  const plan = club.subscription;
  const user = useCurrentUser();
  const { data: activeMembers } = useMembers({ status: 'ACTIVE', pageSize: 1 });
  const [linking, setLinking] = useState(false);

  return (
    <Card>
      <Flex justify="space-between" align="center" wrap="wrap" gap="3" mb="4">
        <Flex align="center" gap="3">
          <h2 className={css({ textStyle: 'h3' })}>Plano do clube</h2>
          <Badge tone={plan.paid ? 'brand' : 'neutral'}>{planLabel(plan)}</Badge>
        </Flex>
        <Flex gap="4" wrap="wrap">
          <a href={supportUrl(club.name, plan.paid)} target="_blank" rel="noopener noreferrer" className={linkStyle}>
            {plan.paid ? 'Pedir ajuda ao suporte' : 'Conhecer o Suporte Axis'}
          </a>
          {plan.organizationId && (
            <a href={user?.portalUrl ?? env.VITE_MAAXIS_PORTAL_URL} target="_blank" rel="noopener noreferrer" className={linkStyle}>
              Ver na Conta Maaxis
            </a>
          )}
        </Flex>
      </Flex>

      <Grid columns={{ base: 2, md: 4 }} gap="3">
        <div className={itemBox}>
          <span className={itemLabel}>Membros ativos</span>
          <strong>{activeMembers ? memberUsage(plan, activeMembers.meta.total) : '—'}</strong>
        </div>
        {exclusiveItems(plan).map((item) => (
          <div key={item.module} className={itemBox}>
            <span className={itemLabel}>{item.label}</span>
            {item.enabled ? <strong>Liberado</strong> : <ExclusiveBadge />}
          </div>
        ))}
      </Grid>

      {!plan.organizationId && (
        <Flex align="center" justify="space-between" gap="3" wrap="wrap" mt="4">
          <p className={css({ textStyle: 'bodySm', color: 'text.muted' })}>
            Este clube ainda não está na Conta Maaxis. Ligue para poder contratar o Suporte Axis.
          </p>
          <Button variant="secondary" size="sm" onClick={() => setLinking(true)}>
            Ligar à Conta Maaxis
          </Button>
        </Flex>
      )}
      <LinkOrganizationDialog open={linking} onClose={() => setLinking(false)} />
    </Card>
  );
}
