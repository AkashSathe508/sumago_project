export const HELPDESK_ROUTES_MENU = [
  { label: 'Overview Dashboard', to: '/helpdesk' },
  { label: 'My Work', to: '/helpdesk/my-work' },
  { label: 'Tickets', to: '/helpdesk/tickets' },
  { label: 'Projects', to: '/helpdesk/projects' },
  { label: 'Tasks', to: '/helpdesk/tasks' },
  { label: 'Kanban Board', to: '/helpdesk/kanban' },
  { label: 'Calendar', to: '/helpdesk/calendar' },
  { label: 'Reports', to: '/helpdesk/reports' },
];

/**
 * Transparent mapping from the 6 backend ticket statuses
 * (`open`, `assigned`, `in_progress`, `pending`, `resolved`, `closed`)
 * to the 3 visual dashboard summary categories.
 */
export const TICKET_STATUS_BUCKETS = Object.freeze({
  open: ['open', 'assigned'],
  in_progress: ['in_progress', 'pending'],
  resolved: ['resolved', 'closed'],
});
