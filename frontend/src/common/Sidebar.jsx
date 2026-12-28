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
    allowedRoles: ['admin', 'manager', 'employee'],
  },
  {
    id: 'meetings',
    label: 'Meetings',
    to: '/meetings',
    icon: Video,
    allowedRoles: ['admin', 'manager', 'employee'],
  },
  {
    id: 'helpdesk',
    label: 'Helpdesk & Tasks',
    to: '/helpdesk',
    icon: CheckSquare,
    allowedRoles: ['admin', 'manager', 'employee'],
    matchPrefix: '/helpdesk',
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
    allowedRoles: ['admin', 'manager'],
  },
  {
    id: 'users',
    label: 'Users',
    to: '/users',
    icon: User,
    allowedRoles: ['admin', 'manager'],
  },
  {
    id: 'settings',
    label: 'Settings',
    to: '/settings',
    icon: CircleDot,
    allowedRoles: [],
  },
];

function PlatformLogoMark() {
  return (
    <svg
      width="32"
      height="34"
      viewBox="0 0 36 38"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Top white layer */}
      <path d="M18 2L33 10L18 18L3 10L18 2Z" fill="#FFFFFF" />
      {/* Middle light-blue layer */}
      <path
        d="M3 16.5L18 24.5L33 16.5L33 19.5L18 27.5L3 19.5V16.5Z"
        fill="#70AED0"
      />
      {/* Bottom warm gold layer */}
      <path
        d="M3 23.5L18 31.5L33 23.5V26.5L18 34.5L3 26.5V23.5Z"
        fill="#E0C88F"
      />
    </svg>
  );
}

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
      {/* Mobile / tablet backdrop */}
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
            <PlatformLogoMark />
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
