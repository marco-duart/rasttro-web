import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { css, cx } from 'styled-system/css';
import { Flex } from 'styled-system/jsx';
import { ChevronDown, ExternalLink, LogOut, Monitor, Moon, Sun, Trash2, User as UserIcon, Building2, Plus } from 'lucide-react';
import { useCurrentClub } from '../features/clubs/hooks';
import { useMyClubs, useLogout, useCurrentUser } from '../features/auth/hooks';
import { useClubStore } from '../stores/club.store';
import { env } from '../config/env';
import { accountPageUrl } from '../auth/portal';
import { useThemeStore } from '../stores/theme.store';
import { Avatar } from '../design-system/Avatar';
import { Badge } from '../design-system/Badge';

const userMenuItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  width: '100%',
  px: '3',
  py: '2',
  fontSize: '14px',
  textAlign: 'left',
  cursor: 'pointer',
  _hover: { bg: 'surface' },
});

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onOutside]);
  return ref;
}

export function Topbar() {
  const { data: club } = useCurrentClub();
  const { data: myClubs } = useMyClubs();
  const user = useCurrentUser();
  const logout = useLogout();
  const setCurrentClubId = useClubStore((s) => s.setCurrentClubId);
  const { preference, cycle } = useThemeStore();
  const navigate = useNavigate();

  const [clubMenuOpen, setClubMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const clubMenuRef = useClickOutside(() => setClubMenuOpen(false));
  const userMenuRef = useClickOutside(() => setUserMenuOpen(false));
  const portalUrl = user?.portalUrl ?? env.VITE_MAAXIS_PORTAL_URL;
  const externalMenuLink = (href: string, label: string) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => setUserMenuOpen(false)}
      className={userMenuItem}
    >
      <ExternalLink size={16} />
      {label}
    </a>
  );

  return (
    <Flex
      as="header"
      h="64px"
      px="5"
      align="center"
      justify="space-between"
      borderBottom="1px solid"
      borderColor="border"
      bg="surface"
      position="sticky"
      top="0"
      zIndex={10}
    >
      <div ref={clubMenuRef} className={css({ position: 'relative' })}>
        <button
          onClick={() => setClubMenuOpen((v) => !v)}
          className={css({
            display: 'flex',
            alignItems: 'center',
            gap: '2',
            px: '2',
            py: '1.5',
            borderRadius: 'md',
            cursor: 'pointer',
            _hover: { bg: 'surface.elevated' },
          })}
        >
          <Avatar name={club?.name ?? '?'} photoUrl={club?.logoUrl} size={28} />
          <span className={css({ fontWeight: '600', fontSize: '14px', display: { base: 'none', sm: 'inline' } })}>{club?.name}</span>
          {club?.subscription.paid && <Badge tone="brand">{club.subscription.plan.name}</Badge>}
          <ChevronDown size={16} color="var(--colors-text-muted)" />
        </button>
        {clubMenuOpen && (
          <div
            className={css({
              position: 'absolute',
              top: '100%',
              left: 0,
              mt: '2',
              bg: 'surface.elevated',
              border: '1px solid',
              borderColor: 'border',
              borderRadius: 'md',
              boxShadow: 'card',
              minW: '240px',
              py: '1',
              zIndex: 20,
            })}
          >
            {myClubs?.filter(({ member }) => member.status === 'ACTIVE').map(({ club: c }) => (
              <button
                key={c.id}
                onClick={() => {
                  setCurrentClubId(c.id);
                  setClubMenuOpen(false);
                  window.location.reload();
                }}
                className={css({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2',
                  width: '100%',
                  px: '3',
                  py: '2',
                  fontSize: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  _hover: { bg: 'surface' },
                })}
              >
                <Building2 size={16} />
                {c.name}
              </button>
            ))}
            <div className={css({ borderTop: '1px solid', borderColor: 'border', my: '1' })} />
            <button
              onClick={() => navigate('/criar-clube')}
              className={css({
                display: 'flex',
                alignItems: 'center',
                gap: '2',
                width: '100%',
                px: '3',
                py: '2',
                fontSize: '14px',
                color: 'brand',
                textAlign: 'left',
                cursor: 'pointer',
                _hover: { bg: 'surface' },
              })}
            >
              <Plus size={16} />
              Criar outro motoclube
            </button>
          </div>
        )}
      </div>

      <Flex align="center" gap="1">
        <button
          aria-label={`Tema: ${preference === 'system' ? 'automático' : preference === 'dark' ? 'escuro' : 'claro'}. Clique para alternar.`}
          title={`Tema: ${preference === 'system' ? 'automático (sistema)' : preference === 'dark' ? 'escuro' : 'claro'}`}
          onClick={cycle}
          className={css({ p: '2', borderRadius: 'md', cursor: 'pointer', color: 'text.muted', _hover: { bg: 'surface.elevated', color: 'text' } })}
        >
          {preference === 'system' ? <Monitor size={18} /> : preference === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div ref={userMenuRef} className={css({ position: 'relative' })}>
          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            className={css({ display: 'flex', alignItems: 'center', gap: '2', p: '1', borderRadius: 'full', cursor: 'pointer' })}
          >
            <Avatar name={user?.name ?? user?.email ?? 'U'} photoUrl={user?.avatarUrl} size={30} />
          </button>
          {userMenuOpen && (
            <div
              className={css({
                position: 'absolute',
                top: '100%',
                right: 0,
                mt: '2',
                bg: 'surface.elevated',
                border: '1px solid',
                borderColor: 'border',
                borderRadius: 'md',
                boxShadow: 'card',
                minW: '220px',
                py: '1',
                zIndex: 20,
              })}
            >
              <div className={css({ px: '3', py: '2', display: 'flex', alignItems: 'center', gap: '2', color: 'text.muted', fontSize: '13px' })}>
                <UserIcon size={14} />
                {user?.name ?? user?.email}
              </div>
              <div className={css({ borderTop: '1px solid', borderColor: 'border', my: '1' })} />
              {externalMenuLink(accountPageUrl(portalUrl, env.VITE_MAAXIS_CLIENT_ID), 'Minha conta')}
              {user?.hasCompany && externalMenuLink(portalUrl, 'Conta Maaxis da empresa')}
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/excluir-conta');
                }}
                className={userMenuItem}
              >
                <Trash2 size={16} />
                Excluir minha conta do Rasttro
              </button>
              <button onClick={logout} className={cx(userMenuItem, css({ color: 'danger' }))}>
                <LogOut size={16} />
                Sair
              </button>
            </div>
          )}
        </div>
      </Flex>
    </Flex>
  );
}
