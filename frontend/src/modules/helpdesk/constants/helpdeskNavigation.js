import { MODULE_3_MANAGEMENT_ROLES, MODULE_3_ROLES } from '../../../lib/rbac';

export const HELPDESK_ROUTES_MENU = [
  { label: 'Overview Dashboard', to: '/helpdesk', allowedRoles: MODULE_3_ROLES },
  { label: 'My Work', to: '/helpdesk/my-work', allowedRoles: MODULE_3_ROLES },
  { label: 'Tickets', to: '/helpdesk/tickets', allowedRoles: MODULE_3_ROLES },
  { label: 'Projects', to: '/helpdesk/projects', allowedRoles: MODULE_3_ROLES },
  { label: 'Tasks', to: '/helpdesk/tasks', allowedRoles: MODULE_3_ROLES },
  { label: 'Kanban Board', to: '/helpdesk/kanban', allowedRoles: MODULE_3_ROLES },
  { label: 'Calendar', to: '/helpdesk/calendar', allowedRoles: MODULE_3_ROLES },
  { label: 'Reports', to: '/helpdesk/reports', allowedRoles: MODULE_3_MANAGEMENT_ROLES },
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
