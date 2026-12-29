import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Shield,
  MapPinned,
  Award,
  CalendarDays,
  Gavel,
  PartyPopper,
  Bike,
  Megaphone,
  Wallet,
  Receipt,
  Landmark,
  Tags,
  Settings,
  ScrollText,
  IdCard,
  Mail,
  MailCheck,
  Sparkles,
} from 'lucide-react';
import { PERMISSIONS } from '../lib/permissions';
import type { ExclusiveModule } from '../lib/plan';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  permission?: string[];
  superAdminOnly?: boolean;
  /** Módulo que só os Suportes liberam: sem ele, o item ganha o selo "Exclusivo". */
  module?: ExclusiveModule;
}

export interface NavGroup {
  label: string | null;
  module?: ExclusiveModule;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { label: 'Visão geral', to: '/', icon: LayoutDashboard },
      { label: 'Novidades', to: '/novidades', icon: Sparkles },
    ],
  },
  {
    label: 'Pessoas',
    items: [
      { label: 'Membros', to: '/membros', icon: Users, permission: [PERMISSIONS.MEMBERS_READ] },
      { label: 'Convites', to: '/convites', icon: Mail, permission: [PERMISSIONS.MEMBERS_MANAGE] },
      { label: 'Prospects', to: '/prospects', icon: UserPlus, permission: [PERMISSIONS.PROSPECTS_READ] },
      { label: 'Cargos e permissões', to: '/cargos', icon: Shield, permission: [PERMISSIONS.ROLES_MANAGE] },
      { label: 'Títulos', to: '/titulos', icon: Award, permission: [PERMISSIONS.TITLES_MANAGE] },
      { label: 'Regionais', to: '/regionais', icon: MapPinned, permission: [PERMISSIONS.CHAPTERS_MANAGE], module: 'chapters' },
    ],
  },
  {
    label: 'Atividades',
    items: [
      { label: 'Agenda', to: '/agenda', icon: CalendarDays },
      { label: 'Reuniões', to: '/reunioes', icon: Gavel, permission: [PERMISSIONS.MEETINGS_READ] },
      { label: 'Eventos', to: '/eventos', icon: PartyPopper, permission: [PERMISSIONS.EVENTS_READ] },
      { label: 'Comboios', to: '/comboios', icon: Bike, permission: [PERMISSIONS.CONVOYS_READ], module: 'convoys' },
    ],
  },
  {
    label: 'Financeiro',
    module: 'finance',
    items: [
      { label: 'Visão geral', to: '/financeiro', icon: Wallet, permission: [PERMISSIONS.FINANCE_READ, PERMISSIONS.FINANCE_MANAGE] },
      { label: 'Mensalidades', to: '/financeiro/mensalidades', icon: Receipt, permission: [PERMISSIONS.FINANCE_READ, PERMISSIONS.FINANCE_MANAGE] },
      { label: 'Caixa', to: '/financeiro/caixa', icon: Landmark, permission: [PERMISSIONS.FINANCE_READ, PERMISSIONS.FINANCE_MANAGE] },
      { label: 'Categorias', to: '/financeiro/categorias', icon: Tags, permission: [PERMISSIONS.FINANCE_MANAGE] },
    ],
  },
  {
    label: 'Comunicação',
    items: [{ label: 'Comunicados', to: '/comunicados', icon: Megaphone, permission: [PERMISSIONS.ANNOUNCEMENTS_READ] }],
  },
  {
    label: 'Clube',
    items: [{ label: 'Minha carteirinha', to: '/carteirinha', icon: IdCard }],
  },
  {
    label: 'Administração',
    items: [
      { label: 'Configurações', to: '/configuracoes', icon: Settings, permission: [PERMISSIONS.SETTINGS_MANAGE] },
      { label: 'Auditoria', to: '/auditoria', icon: ScrollText, permission: [PERMISSIONS.AUDIT_READ] },
    ],
  },
  {
    label: 'Plataforma',
    items: [{ label: 'E-mails enviados', to: '/admin/emails', icon: MailCheck, superAdminOnly: true }],
  },
];
