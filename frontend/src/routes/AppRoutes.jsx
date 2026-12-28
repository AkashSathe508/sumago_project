import { Navigate, Route, Routes } from 'react-router-dom';
import { PlatformShellLayout } from '../layouts/PlatformShellLayout';
import { ModulePlaceholderPage } from '../common/ModulePlaceholderPage';
import { HelpdeskDashboardPage } from '../modules/helpdesk/pages/HelpdeskDashboardPage';
import { HelpdeskPlaceholderPage } from '../modules/helpdesk/pages/HelpdeskPlaceholderPage';
import { ProtectedRoute } from './ProtectedRoute';

const MODULE_3_ROLES = ['admin', 'manager', 'employee'];
const MODULE_3_MANAGER_ROLES = ['admin', 'manager'];

function withHelpdeskShell(element, { showSubnav = true, title, subtitle } = {}) {
  return (
    <ProtectedRoute allowedRoles={MODULE_3_ROLES}>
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
    <Routes>
      <Route path="/" element={<Navigate to="/helpdesk" replace />} />

      {/* Module 3 — Reference Overview Dashboard (no extra subnav bar so layout matches reference 1:1) */}
      <Route
        path="/helpdesk"
        element={withHelpdeskShell(<HelpdeskDashboardPage />, { showSubnav: false })}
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
        element={
          <ProtectedRoute allowedRoles={MODULE_3_MANAGER_ROLES}>
            <PlatformShellLayout showHelpdeskSubnav>
              <HelpdeskPlaceholderPage
                pageTitle="Reports & Excel Export"
                description="Manager and Admin analytics covering ticket counts, overdue tasks, hours by person/project, and 4-sheet .xlsx export."
                plannedEndpoints={[
                  'GET /api/helpdesk/reports/summary',
                  'GET /api/helpdesk/reports/export',
                ]}
              />
            </PlatformShellLayout>
          </ProtectedRoute>
        }
      />

      {/* Other Platform Modules — Integration Placeholders */}
      <Route
        path="/dashboard"
        element={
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
        }
      />

      <Route
        path="/field-work"
        element={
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
        }
      />

      <Route
        path="/meetings"
        element={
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
        }
      />

      <Route
        path="/spardha-pariksha"
        element={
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
        }
      />

      <Route
        path="/users"
        element={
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
        }
      />

      <Route
        path="/settings"
        element={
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
        }
      />

      <Route path="*" element={<Navigate to="/helpdesk" replace />} />
    </Routes>
  );
}
