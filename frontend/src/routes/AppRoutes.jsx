import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PlatformShellLayout } from '../layouts/PlatformShellLayout';
import { LoadingState } from '../common/LoadingState';
import { ProtectedRoute } from './ProtectedRoute';
import { MODULE_3_MANAGEMENT_ROLES, MODULE_3_ROLES } from '../lib/rbac';

// Lazy-loaded Authentication & Profile chunks
const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const VerifyOtpPage = lazy(() =>
  import('../pages/auth/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const ResetPasswordPage = lazy(() =>
  import('../pages/auth/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const UnauthorizedPage = lazy(() =>
  import('../pages/auth/UnauthorizedPage').then((m) => ({
    default: m.UnauthorizedPage,
  }))
);
const ProfilePage = lazy(() =>
  import('../pages/profile/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

// Lazy-loaded Module 3 & Platform Placeholder chunks
const HelpdeskDashboardPage = lazy(() =>
  import('../modules/helpdesk/pages/HelpdeskDashboardPage').then((m) => ({
    default: m.HelpdeskDashboardPage,
  }))
);
const HelpdeskPlaceholderPage = lazy(() =>
  import('../modules/helpdesk/pages/HelpdeskPlaceholderPage').then((m) => ({
    default: m.HelpdeskPlaceholderPage,
  }))
);
const ModulePlaceholderPage = lazy(() =>
  import('../common/ModulePlaceholderPage').then((m) => ({
    default: m.ModulePlaceholderPage,
  }))
);

function RouteSuspenseFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-6">
      <div className="w-full max-w-md">
        <LoadingState message="Loading view..." rows={3} />
      </div>
    </div>
  );
}

function withHelpdeskShell(
  element,
  {
    allowedRoles = MODULE_3_ROLES,
    showSubnav = true,
    title,
    subtitle,
  } = {}
) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <PlatformShellLayout
        showHelpdeskSubnav={showSubnav}
        title={title}
        subtitle={subtitle}
      >
        {element}
      </PlatformShellLayout>
    </ProtectedRoute>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/helpdesk" replace />} />

        {/* Shared Authentication Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Authenticated User Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Account"
                title="My Profile"
                subtitle="View your verified platform identity and manage password settings"
              >
                <ProfilePage />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        {/* Module 3 — Reference Overview Dashboard */}
        <Route
          path="/helpdesk"
          element={withHelpdeskShell(<HelpdeskDashboardPage />, {
            showSubnav: false,
          })}
        />

        {/* Module 3 Sub-routes */}
        <Route
          path="/helpdesk/my-work"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="My Work"
              description="Personal priority queue grouped into Overdue, Due Today, and Due This Week (Asia/Kolkata) across tasks, subtasks, and tickets."
              plannedEndpoints={['GET /api/helpdesk/my-work']}
            />
          )}
        />

        <Route
          path="/helpdesk/tickets"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Tickets"
              description="Helpdesk ticket queue with TKT-XXXX tracking, SLA countdowns, overdue indicators, assignment, and priority controls."
              plannedEndpoints={[
                'GET /api/helpdesk/tickets',
                'POST /api/helpdesk/tickets',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/tickets/:id"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Ticket Detail"
              description="Detailed ticket view with strict status transitions, comments & @mentions, file attachments/web links, and audit history."
              plannedEndpoints={[
                'GET /api/helpdesk/tickets/:id',
                'PATCH /api/helpdesk/tickets/:id/status',
                'PATCH /api/helpdesk/tickets/:id/assign',
                'PATCH /api/helpdesk/tickets/:id/priority',
                'GET /api/helpdesk/tickets/:id/comments',
                'GET /api/helpdesk/tickets/:id/history',
                'GET /api/helpdesk/tickets/:ticketId/attachments',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/projects"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Projects"
              description="Role-scoped project directory showing progress_percent, timelines, and project management actions for admins and managers."
              plannedEndpoints={[
                'GET /api/helpdesk/projects',
                'POST /api/helpdesk/projects',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/projects/:id"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Project Detail & Members"
              description="Project workspace with member management, task breakdown, and project Kanban shortcut."
              plannedEndpoints={[
                'GET /api/helpdesk/projects/:id',
                'PUT /api/helpdesk/projects/:id',
                'DELETE /api/helpdesk/projects/:id',
                'GET /api/helpdesk/projects/:id/members',
                'POST /api/helpdesk/projects/:id/members',
                'DELETE /api/helpdesk/projects/:id/members/:userId',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/tasks"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Tasks"
              description="Active project and assigned tasks with priority, source tags (manual, meeting, field), and estimated vs actual hours."
              plannedEndpoints={[
                'GET /api/helpdesk/tasks',
                'POST /api/helpdesk/tasks',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/tasks/:id"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Task Detail"
              description="Full task workspace featuring subtasks, live timer & manual time logs, comments & @mentions, attachments/links, and history."
              plannedEndpoints={[
                'GET /api/helpdesk/tasks/:id',
                'PATCH /api/helpdesk/tasks/:id',
                'GET /api/helpdesk/tasks/:taskId/subtasks',
                'POST /api/helpdesk/tasks/:id/timer',
                'GET /api/helpdesk/tasks/:taskId/time-logs',
                'GET /api/helpdesk/tasks/:taskId/comments',
                'GET /api/helpdesk/tasks/:id/history',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/kanban"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Kanban Board"
              description="5-column board (To Do, In Progress, Review, Completed, Blocked) scoped by selected project with role-gated completion moves."
              plannedEndpoints={[
                'GET /api/helpdesk/projects/:projectId/kanban',
                'PATCH /api/helpdesk/tasks/:id/move',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/calendar"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Calendar & Timeline"
              description="Unified deadline calendar across tasks, subtasks, and tickets with timeline preview and authenticated .ics export."
              plannedEndpoints={[
                'GET /api/helpdesk/calendar/tasks?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD',
                'GET /api/helpdesk/calendar/tasks.ics',
              ]}
            />
          )}
        />

        <Route
          path="/helpdesk/reports"
          element={withHelpdeskShell(
            <HelpdeskPlaceholderPage
              pageTitle="Reports & Excel Export"
              description="Manager and Admin analytics covering ticket counts, overdue tasks, hours by person/project, and 4-sheet .xlsx export."
              plannedEndpoints={[
                'GET /api/helpdesk/reports/summary',
                'GET /api/helpdesk/reports/export',
              ]}
            />,
            { allowedRoles: MODULE_3_MANAGEMENT_ROLES }
          )}
        />

        {/* Other Platform Modules — Integration Placeholders */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Platform"
                title="Unified Dashboard"
                subtitle="Cross-module workspace summary"
              >
                <ModulePlaceholderPage
                  moduleName="Platform Dashboard"
                  description="Reserved for the future cross-module home dashboard combining Field Work, Meetings, Helpdesk & Tasks, and Spardha Pariksha."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/field-work"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Module 1"
                title="Field Work"
                subtitle="Attendance, check-ins, and field visit logs"
              >
                <ModulePlaceholderPage
                  moduleName="Module 1 — Field Work"
                  description="Integration placeholder reserved for the Field Work team."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/meetings"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Module 2"
                title="Meetings"
                subtitle="Online meetings, agendas, and MOM task sync"
              >
                <ModulePlaceholderPage
                  moduleName="Module 2 — Online Meetings"
                  description="Integration placeholder reserved for the Online Meetings web module."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/spardha-pariksha"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Module 4"
                title="Spardha Pariksha"
                subtitle="Exam preparation, mock tests, and GK updates"
              >
                <ModulePlaceholderPage
                  moduleName="Module 4 — Spardha Pariksha"
                  description="Integration placeholder reserved for Raviraj / Module 4 frontend."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={MODULE_3_MANAGEMENT_ROLES}>
              <PlatformShellLayout
                moduleBadge="Shared"
                title="Users & Directory"
                subtitle="Team members, roles, and project assignments"
              >
                <ModulePlaceholderPage
                  moduleName="Users Directory"
                  description="Placeholder pending shared user-directory and role management APIs."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <PlatformShellLayout
                moduleBadge="Shared"
                title="Settings"
                subtitle="Profile preferences and platform configuration"
              >
                <ModulePlaceholderPage
                  moduleName="Platform Settings"
                  description="Placeholder pending Supabase Auth profile management integration."
                />
              </PlatformShellLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/helpdesk" replace />} />
      </Routes>
    </Suspense>
  );
}
