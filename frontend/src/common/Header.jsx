import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Headphones,
  LogIn,
  LogOut,
  Menu,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { MODULE_3_ROLES } from '../lib/rbac';
import { Avatar } from './Avatar';
import { HELPDESK_ROUTES_MENU } from '../modules/helpdesk/constants/helpdeskNavigation';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../modules/helpdesk/hooks/useHelpdeskQueries';
import { formatRelativeTime } from '../modules/helpdesk/utils/dateAndSla';

export function Header({
  moduleBadge = 'Module 3',
  title = 'Helpdesk & Task Management',
  subtitle = 'Raise, track and resolve requests and project tasks',
  onOpenSidebar,
}) {
  const {
    displayIdentity,
    isAuthenticated,
    isAuthorized,
    isDevAuthBypass,
    hasRole,
    signOut,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moduleMenuOpen, setModuleMenuOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const moduleMenuRef = useRef(null);

  const canUseHelpdeskNotifications = Boolean(
    isAuthorized && hasRole(MODULE_3_ROLES)
  );
  const notificationsQuery = useNotificationsQuery({
    limit: 20,
    enabled: canUseHelpdeskNotifications,
  });
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();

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

  const visibleModuleRoutes = HELPDESK_ROUTES_MENU.filter((route) =>
    hasRole(route.allowedRoles)
  );

  const handleLogout = async () => {
    setProfileOpen(false);
    await signOut();
    navigate('/login', { replace: true });
  };

  const notifications = notificationsQuery.data?.notifications || [];
  const unreadCount = notificationsQuery.data?.unreadCount || 0;

  const handleNotificationClick = async (item) => {
    if (!item.is_read) {
      markReadMutation.mutate(item.id);
    }
    setNotifOpen(false);
    if (item.entity_type === 'ticket' && item.entity_id) {
      navigate(`/helpdesk/tickets/${item.entity_id}`);
    } else if (item.entity_type === 'task' && item.entity_id) {
      navigate(`/helpdesk/tasks/${item.entity_id}`);
    }
  };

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

              {moduleMenuOpen && visibleModuleRoutes.length > 0 && (
                <div
                  role="menu"
                  className="absolute left-0 z-30 mt-2 w-56 rounded-[10px] border border-[#E2E5E9] bg-white py-1.5 shadow-lg"
                >
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Module 3 Views
                  </p>
                  {visibleModuleRoutes.map((route) => {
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

            {isDevAuthBypass && (
              <span
                title="Temporary local development authentication bypass using isolated mock services"
                className="inline-flex items-center rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-semibold text-[#92400E]"
              >
                Dev Auth Bypass (Mock Data)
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
        {/* Live Module 3 Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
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
            <div className="absolute right-0 z-30 mt-2 w-80 rounded-[12px] border border-[#E2E5E9] bg-white shadow-lg overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E5E9] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#17212B]">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#FBEAEA] px-2 py-0.5 text-[10px] font-semibold text-[#C44B4B]">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={markAllReadMutation.isPending}
                    onClick={() => markAllReadMutation.mutate()}
                    className="text-[11px] font-medium text-[#3B82B0] hover:text-[#256085] disabled:opacity-50 cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#EEF1F4]">
                {!canUseHelpdeskNotifications ? (
                  <div className="px-4 py-6 text-center text-xs text-[#64748B]">
                    Module 3 notifications are available for authorized workspace roles.
                  </div>
                ) : notificationsQuery.isLoading ? (
                  <div className="px-4 py-6 text-center text-xs text-[#64748B]">
                    Loading notifications...
                  </div>
                ) : notificationsQuery.isError ? (
                  <div className="px-4 py-5 text-center text-xs">
                    <p className="text-[#C44B4B] font-medium">
                      {notificationsQuery.error?.message || 'Unable to load notifications'}
                    </p>
                    <button
                      type="button"
                      onClick={() => notificationsQuery.refetch()}
                      className="mt-2 font-semibold text-[#3B82B0] hover:underline cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[#64748B]">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`w-full px-3.5 py-2.5 text-left hover:bg-[#F8F9FB] cursor-pointer ${
                        !item.is_read ? 'bg-[#F3F8FC]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#17212B]">
                          {item.title}
                        </p>
                        {!item.is_read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#599BC9]" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#64748B] line-clamp-2">
                        {item.message}
                      </p>
                      {item.created_at && (
                        <p className="mt-1 text-[10px] text-[#94A3B8]">
                          {formatRelativeTime(item.created_at)}
                        </p>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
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
            <div
              role="menu"
              className="absolute right-0 z-30 mt-2 w-60 rounded-[12px] border border-[#E2E5E9] bg-white p-2 shadow-lg"
            >
              <div className="border-b border-[#EEF1F4] px-2.5 pb-2 pt-1">
                <p className="text-xs font-bold text-[#17212B] truncate">
                  {displayIdentity.full_name}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {displayIdentity.role
                    ? `Role: ${displayIdentity.role}`
                    : displayIdentity.designation}
                </p>
              </div>

              <div className="mt-1.5 space-y-0.5">
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#17212B] hover:bg-[#F5F6F8]"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>My Profile</span>
                </Link>

                {hasRole(MODULE_3_ROLES) && (
                  <Link
                    to="/helpdesk/my-work"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-xs font-medium text-[#17212B] hover:bg-[#F5F6F8]"
                  >
                    My Work Dashboard
                  </Link>
                )}

                {isDevAuthBypass ? (
                  <p className="mt-1 rounded-md bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-medium text-[#92400E]">
                    Simulated dev admin active (auth &amp; backend calls mocked locally).
                  </p>
                ) : isAuthenticated ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-semibold text-[#C44B4B] hover:bg-[#FBEAEA] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#3B82B0] hover:bg-[#E6F2FA]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
