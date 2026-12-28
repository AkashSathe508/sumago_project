/**
 * DEVELOPMENT-ONLY MOCK FIXTURES (Phase 1 Visual Preview)
 *
 * Strict rules:
 * - Never import inside reusable common UI primitives.
 * - Never use as a silent fallback when real backend API calls fail.
 * - Never use to bypass authentication or role authorization.
 * - Structured to match backend Module 3 response fields (`TKT-XXXX`, statuses, priorities).
 */

export const DASHBOARD_PREVIEW_SOURCE = 'PHASE_1_DEVELOPMENT_PREVIEW';

export const DASHBOARD_KPI_PREVIEW = Object.freeze({
  openTickets: 18,
  inProgressTickets: 12,
  resolvedTickets: 126,
  myTasks: 8,
});

export const TICKETS_BY_STATUS_PREVIEW = Object.freeze({
  total: 156,
  open: 18,
  inProgress: 12,
  resolved: 126,
});

/**
 * Note: Backend does not yet expose a weekday historical Assigned vs Completed endpoint.
 * This series is strictly a Phase 1 development preview matching the reference layout.
 */
export const TASK_OVERVIEW_PREVIEW = Object.freeze({
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  assigned: [12, 9, 15, 11, 13, 8],
  completed: [8, 6, 10, 11, 9, 5],
});

export const RECENT_TICKETS_PREVIEW = Object.freeze([
  {
    id: 'mock-tkt-1024',
    ticket_code: 'TKT-1024',
    title: 'Login issue on mobile app',
    raised_by_name: 'Aarti Patil',
    priority: 'high',
    status: 'open',
  },
  {
    id: 'mock-tkt-1023',
    ticket_code: 'TKT-1023',
    title: 'Attendance not syncing',
    raised_by_name: 'Rohit Wagh',
    priority: 'medium',
    status: 'in_progress',
  },
  {
    id: 'mock-tkt-1022',
    ticket_code: 'TKT-1022',
    title: 'Unable to upload report',
    raised_by_name: 'Sneha More',
    priority: 'low',
    status: 'resolved',
  },
]);

export const MY_TASKS_PREVIEW = Object.freeze([
  {
    id: 'mock-task-201',
    title: 'Verify mobile auth callback logs',
    project_name: 'Field Work Sync',
    due_date: '2026-12-29',
    priority: 'high',
    status: 'in_progress',
  },
  {
    id: 'mock-task-202',
    title: 'Prepare weekly SLA escalation summary',
    project_name: 'Helpdesk Operations',
    due_date: '2026-12-30',
    priority: 'medium',
    status: 'todo',
  },
  {
    id: 'mock-task-203',
    title: 'Review attendance export validation',
    project_name: 'Platform Core',
    due_date: '2026-12-31',
    priority: 'low',
    status: 'review',
  },
]);
