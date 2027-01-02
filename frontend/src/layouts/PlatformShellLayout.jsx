import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Sidebar } from '../common/Sidebar';
import { Header } from '../common/Header';
import { useAuth } from '../context/useAuth';
import { HELPDESK_ROUTES_MENU } from '../modules/helpdesk/constants/helpdeskNavigation';

export function PlatformShellLayout({
  children,
  moduleBadge = 'Module 3',
  title = 'Helpdesk & Task Management',
  subtitle = 'Raise, track and resolve requests and project tasks',
  showHelpdeskSubnav = false,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { hasRole } = useAuth();

  const visibleSubnav = HELPDESK_ROUTES_MENU.filter((item) =>
    hasRole(item.allowedRoles)
  );

  return (
    <div className="flex min-h-screen bg-[#F5F6F8] text-[#17212B]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-4 sm:px-6 lg:px-7 lg:py-5">
          <Header
            moduleBadge={moduleBadge}
            title={title}
            subtitle={subtitle}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          {/* Compact sub-navigation shown only on Module 3 sub-pages so /helpdesk matches reference 1:1 */}
          {showHelpdeskSubnav && visibleSubnav.length > 0 && (
            <nav
              aria-label="Helpdesk Sections"
              className="mb-4 flex items-center gap-1.5 overflow-x-auto rounded-[10px] border border-[#E2E5E9] bg-white px-3 py-2 shadow-[var(--shadow-card)]"
            >
              {visibleSubnav.map((item) => {
                const isExact = location.pathname === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isExact
                        ? 'bg-[#619DBF] text-white'
                        : 'text-[#64748B] hover:bg-[#F5F6F8] hover:text-[#17212B]'
                    }`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          )}

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
