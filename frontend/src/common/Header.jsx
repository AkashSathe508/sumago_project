import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Headphones,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { Avatar } from './Avatar';
import { HELPDESK_ROUTES_MENU } from '../modules/helpdesk/constants/helpdeskNavigation';

const PREVIEW_NOTIFICATIONS = [
  {
    id: 'preview-notif-1',
    title: 'TKT-1024 assigned to you',
    detail: 'Login issue on mobile app • High priority',
    unread: true,
  },
  {
    id: 'preview-notif-2',
    title: 'Task due tomorrow',
    detail: 'Verify attendance sync payload',
    unread: true,
  },
];

export function Header({
  moduleBadge = 'Module 3',
  title = 'Helpdesk & Task Management',
  subtitle = 'Raise, track and resolve requests and project tasks',
  onOpenSidebar,
}) {
  const { displayIdentity, isPreviewMode } = useAuth();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moduleMenuOpen, setModuleMenuOpen] = useState(false);
  const [unreadIds, setUnreadIds] = useState(() =>
    PREVIEW_NOTIFICATIONS.filter((n) => n.unread).map((n) => n.id)
  );

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const moduleMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (
        moduleMenuRef.current &&
        !moduleMenuRef.current.contains(event.target)
      ) {
        setModuleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = unreadIds.length;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 pb-4">
      {/* Left: Mobile menu button + Module Icon + Title Block */}
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E5E9] bg-white text-[#17212B] hover:bg-slate-50 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Purple Headset Icon */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFE9F7] text-[#8E64B5]">
          <Headphones className="h-6 w-6" strokeWidth={2} />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {/* Module 3 badge doubles as quick workspace route switcher */}
            <div className="relative" ref={moduleMenuRef}>
              <button
                type="button"
                onClick={() => setModuleMenuOpen((prev) => !prev)}
                aria-expanded={moduleMenuOpen}
                aria-haspopup="menu"
                title="Switch Module 3 view"
                className="inline-flex items-center gap-1 rounded-full bg-[#2B6789] px-3 py-0.5 text-[11px] font-semibold text-white hover:bg-[#225470] transition-colors cursor-pointer"
              >
                <span>{moduleBadge}</span>
              </button>

              {moduleMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 z-30 mt-2 w-56 rounded-[10px] border border-[#E2E5E9] bg-white py-1.5 shadow-lg"
                >
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Module 3 Views
                  </p>
                  {HELPDESK_ROUTES_MENU.map((route) => {
                    const isCurrent = location.pathname === route.to;
                    return (
                      <Link
                        key={route.to}
                        to={route.to}
                        role="menuitem"
                        onClick={() => setModuleMenuOpen(false)}
                        className={`block px-3 py-1.5 text-xs transition-colors ${
                          isCurrent
                            ? 'bg-[#E6F2FA] font-semibold text-[#2B6789]'
                            : 'text-[#17212B] hover:bg-[#F5F6F8]'
                        }`}
                      >
                        {route.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {isPreviewMode && (
              <span
                title="Using isolated Phase 1 mock fixtures"
                className="rounded-full bg-[#E6EAF0] px-2 py-0.5 text-[10px] font-medium text-[#475569]"
              >
                Dev Preview (Mock Data)
              </span>
            )}
          </div>

          <h1 className="mt-0.5 text-[19px] sm:text-[23px] sm:truncate font-bold tracking-tight text-[#17212B] leading-tight">
            {title}
          </h1>
          <p className="text-[12px] sm:text-[12.5px] sm:truncate text-[#64748B] leading-snug">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: Notification Bell & User Profile Pill */}
      <div className="flex items-center gap-3.5 ml-auto">
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#17212B] hover:bg-white transition-colors cursor-pointer"
          >
            <Bell className="h-[20px] w-[20px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E65A5A] ring-2 ring-[#F5F6F8]"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-30 mt-2 w-72 rounded-[12px] border border-[#E2E5E9] bg-white shadow-lg overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E5E9] px-3.5 py-2.5">
                <span className="text-xs font-bold text-[#17212B]">
                  Notifications {isPreviewMode ? '(Preview)' : ''}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnreadIds([])}
                    className="text-[11px] font-medium text-[#3B82B0] hover:text-[#256085] cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#EEF1F4]">
                {PREVIEW_NOTIFICATIONS.map((item) => {
                  const isUnread = unreadIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setUnreadIds((prev) =>
                          prev.filter((id) => id !== item.id)
                        )
                      }
                      className={`w-full px-3.5 py-2.5 text-left hover:bg-[#F8F9FB] cursor-pointer ${
                        isUnread ? 'bg-[#F3F8FC]' : ''
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#17212B]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {item.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-full border border-[#DCE1E7] bg-white py-1 pl-1.5 pr-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Avatar
              name={displayIdentity.full_name}
              initials={displayIdentity.initials}
              size="md"
            />
            <div className="text-left leading-tight">
              <p className="text-[12.5px] font-semibold text-[#17212B]">
                {displayIdentity.full_name}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {displayIdentity.designation}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B] ml-1" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 z-30 mt-2 w-64 rounded-[12px] border border-[#E2E5E9] bg-white p-3 shadow-lg">
              <p className="text-xs font-bold text-[#17212B]">
                {displayIdentity.full_name}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {displayIdentity.isPlaceholder
                  ? 'Development placeholder — live identity loads after Supabase Auth integration.'
                  : `Role: ${displayIdentity.role}`}
              </p>
              <div className="mt-2.5 border-t border-[#EEF1F4] pt-2">
                <Link
                  to="/helpdesk/my-work"
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-md px-2 py-1.5 text-xs font-medium text-[#17212B] hover:bg-[#F5F6F8]"
                >
                  My Work Dashboard
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-md px-2 py-1.5 text-xs font-medium text-[#17212B] hover:bg-[#F5F6F8]"
                >
                  Account Settings (Placeholder)
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
