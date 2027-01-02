import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart2,
  CheckSquare,
  CircleDot,
  Home,
  MapPin,
  Trophy,
  User,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { MODULE_3_MANAGEMENT_ROLES, MODULE_3_ROLES } from '../lib/rbac';
import { PlatformLogoMark } from './PlatformLogoMark';

const PRIMARY_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    to: '/dashboard',
    icon: Home,
    allowedRoles: [],
  },
  {
    id: 'field-work',
    label: 'Field Work',
    to: '/field-work',
    icon: MapPin,
    allowedRoles: [],
  },
  {
    id: 'meetings',
    label: 'Meetings',
    to: '/meetings',
    icon: Video,
    allowedRoles: [],
  },
  {
    id: 'helpdesk',
    label: 'Helpdesk & Tasks',
    to: '/helpdesk',
    icon: CheckSquare,
    allowedRoles: MODULE_3_ROLES,
  },
  {
    id: 'spardha-pariksha',
    label: 'Spardha Pariksha',
    to: '/spardha-pariksha',
    icon: Trophy,
    allowedRoles: [],
  },
];

const SECONDARY_NAV_ITEMS = [
  {
    id: 'reports',
    label: 'Reports',
    to: '/helpdesk/reports',
    icon: BarChart2,
    allowedRoles: MODULE_3_MANAGEMENT_ROLES,
  },
  {
    id: 'users',
    label: 'Users',
    to: '/users',
    icon: User,
    allowedRoles: MODULE_3_MANAGEMENT_ROLES,
  },
  {
    id: 'settings',
    label: 'Settings',
    to: '/settings',
    icon: CircleDot,
    allowedRoles: [],
  },
];

export function Sidebar({ isOpen = false, onClose }) {
  const location = useLocation();
  const { hasRole } = useAuth();

  const visiblePrimary = PRIMARY_NAV_ITEMS.filter((item) =>
    hasRole(item.allowedRoles)
  );
  const visibleSecondary = SECONDARY_NAV_ITEMS.filter((item) =>
    hasRole(item.allowedRoles)
  );

  const isItemActive = (item) => {
    if (item.id === 'helpdesk') {
      return (
        location.pathname === '/helpdesk' ||
        (location.pathname.startsWith('/helpdesk/') &&
          !location.pathname.startsWith('/helpdesk/reports'))
      );
    }
    return location.pathname === item.to;
  };

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const active = isItemActive(item);

    return (
      <NavLink
        key={item.id}
        to={item.to}
        onClick={() => onClose?.()}
        className={`flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-[14px] font-medium transition-colors ${
          active
            ? 'bg-[#619DBF] text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
            : 'text-[#E6EEF3] hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
        <span className="truncate">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Platform Navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[228px] shrink-0 flex-col bg-[#203F50] text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-start justify-between px-4 pt-5 pb-5">
          <NavLink
            to="/helpdesk"
            onClick={() => onClose?.()}
            className="flex items-center gap-2.5 focus:outline-none"
          >
            <PlatformLogoMark width={32} height={34} />
            <div className="leading-[1.15]">
              <p className="text-[14px] font-bold tracking-tight text-white">
                Unified
              </p>
              <p className="text-[14px] font-bold tracking-tight text-white">
                Work &amp; Learning
              </p>
              <p className="text-[14px] font-bold tracking-tight text-white">
                Platform
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-1 flex-col px-3 pb-5">
          <div className="space-y-1">{visiblePrimary.map(renderNavItem)}</div>

          <div className="mt-7 space-y-1">
            {visibleSecondary.map(renderNavItem)}
          </div>
        </nav>
      </aside>
    </>
  );
}
