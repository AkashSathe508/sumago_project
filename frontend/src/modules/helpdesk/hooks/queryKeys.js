/**
 * Centralized TanStack Query key factory scoped by authenticated user ID
 * to guarantee cache isolation across identity switches.
 */
export const helpdeskQueryKeys = {
  all: ['helpdesk'],
  myWork: (userId) => ['helpdesk', userId || 'anon', 'my-work'],
  notifications: (userId, params = {}) => [
    'helpdesk',
    userId || 'anon',
    'notifications',
    params,
  ],
  notificationsBase: (userId) => ['helpdesk', userId || 'anon', 'notifications'],

  tickets: (userId) => ['helpdesk', userId || 'anon', 'tickets'],
  ticket: (userId, id) => ['helpdesk', userId || 'anon', 'tickets', id],
  ticketHistory: (userId, id) => [
    'helpdesk',
    userId || 'anon',
    'tickets',
    id,
    'history',
  ],
  ticketAttachments: (userId, ticketId) => [
    'helpdesk',
    userId || 'anon',
    'tickets',
    ticketId,
    'attachments',
  ],

  projects: (userId) => ['helpdesk', userId || 'anon', 'projects'],
  project: (userId, id) => ['helpdesk', userId || 'anon', 'projects', id],
  projectMembers: (userId, id) => [
    'helpdesk',
    userId || 'anon',
    'projects',
    id,
    'members',
  ],

  tasks: (userId) => ['helpdesk', userId || 'anon', 'tasks'],
  task: (userId, id) => ['helpdesk', userId || 'anon', 'tasks', id],
  taskHistory: (userId, id) => [
    'helpdesk',
    userId || 'anon',
    'tasks',
    id,
    'history',
  ],
  taskAttachments: (userId, taskId) => [
    'helpdesk',
    userId || 'anon',
    'tasks',
    taskId,
    'attachments',
  ],
  subtasks: (userId, taskId) => [
    'helpdesk',
    userId || 'anon',
    'tasks',
    taskId,
    'subtasks',
  ],
  attachmentSignedUrl: (userId, attachmentId) => [
    'helpdesk',
    userId || 'anon',
    'attachments',
    attachmentId,
    'download-url',
  ],
};
