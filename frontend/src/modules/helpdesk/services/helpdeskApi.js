import {
  apiDelete,
  apiDownload,
  apiGet,
  apiPatch,
  apiPost,
  apiPut,
  apiUpload,
} from '../../../lib/apiClient';

/**
 * Verified Module 3 Backend API Adapters (/api/helpdesk/*)
 * Every endpoint below maps 1:1 to backend/src/routes/*.js.
 */
export const helpdeskApi = {
  // Auth check
  checkAuth: () => apiGet('/api/helpdesk/auth-check'),

  // Projects & Members
  getProjects: () => apiGet('/api/helpdesk/projects'),
  getProjectById: (id) => apiGet(`/api/helpdesk/projects/${id}`),
  createProject: (payload) => apiPost('/api/helpdesk/projects', payload),
  updateProject: (id, payload) => apiPut(`/api/helpdesk/projects/${id}`, payload),
  deleteProject: (id) => apiDelete(`/api/helpdesk/projects/${id}`),
  getProjectMembers: (id) => apiGet(`/api/helpdesk/projects/${id}/members`),
  addProjectMember: (id, userId) =>
    apiPost(`/api/helpdesk/projects/${id}/members`, { userId }),
  removeProjectMember: (id, userId) =>
    apiDelete(`/api/helpdesk/projects/${id}/members/${userId}`),

  // Tickets
  getTickets: () => apiGet('/api/helpdesk/tickets'),
  getTicketById: (id) => apiGet(`/api/helpdesk/tickets/${id}`),
  createTicket: (payload) => apiPost('/api/helpdesk/tickets', payload),
  assignTicket: (id, assigned_to) =>
    apiPatch(`/api/helpdesk/tickets/${id}/assign`, { assigned_to }),
  updateTicketStatus: (id, status) =>
    apiPatch(`/api/helpdesk/tickets/${id}/status`, { status }),
  updateTicketPriority: (id, priority) =>
    apiPatch(`/api/helpdesk/tickets/${id}/priority`, { priority }),
  getTicketComments: (id) => apiGet(`/api/helpdesk/tickets/${id}/comments`),
  addTicketComment: (id, comment) =>
    apiPost(`/api/helpdesk/tickets/${id}/comments`, { comment }),
  getTicketHistory: (id) => apiGet(`/api/helpdesk/tickets/${id}/history`),

  // Tasks, Subtasks, Time Logs & Comments
  getTasks: () => apiGet('/api/helpdesk/tasks'),
  getTaskById: (id) => apiGet(`/api/helpdesk/tasks/${id}`),
  createTask: (payload) => apiPost('/api/helpdesk/tasks', payload),
  updateTask: (id, payload) => apiPatch(`/api/helpdesk/tasks/${id}`, payload),
  assignTask: (id, assigned_to) =>
    apiPatch(`/api/helpdesk/tasks/${id}/assign`, { assigned_to }),
  updateTaskStatus: (id, status) =>
    apiPatch(`/api/helpdesk/tasks/${id}/status`, { status }),
  moveTask: (id, status) => apiPatch(`/api/helpdesk/tasks/${id}/move`, { status }),
  deleteTask: (id) => apiDelete(`/api/helpdesk/tasks/${id}`),
  restoreTask: (id) => apiPatch(`/api/helpdesk/tasks/${id}/restore`),
  getTaskHistory: (id) => apiGet(`/api/helpdesk/tasks/${id}/history`),
  getSubtasks: (taskId) => apiGet(`/api/helpdesk/tasks/${taskId}/subtasks`),
  createSubtask: (taskId, payload) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/subtasks`, payload),
  updateSubtask: (id, payload) =>
    apiPatch(`/api/helpdesk/tasks/subtasks/${id}`, payload),
  deleteSubtask: (id) => apiDelete(`/api/helpdesk/tasks/subtasks/${id}`),
  getTaskComments: (taskId) => apiGet(`/api/helpdesk/tasks/${taskId}/comments`),
  addTaskComment: (taskId, comment) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/comments`, { comment }),
  toggleTaskTimer: (id, action) =>
    apiPost(`/api/helpdesk/tasks/${id}/timer`, { action }),
  addManualTimeLog: (taskId, payload) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/time-logs`, payload),
  getTaskTimeLogs: (taskId) => apiGet(`/api/helpdesk/tasks/${taskId}/time-logs`),

  // Attachments & Links
  getTicketAttachments: (ticketId) =>
    apiGet(`/api/helpdesk/tickets/${ticketId}/attachments`),
  uploadTicketAttachment: (ticketId, formData) =>
    apiUpload(`/api/helpdesk/tickets/${ticketId}/attachments`, formData),
  addTicketLink: (ticketId, payload) =>
    apiPost(`/api/helpdesk/tickets/${ticketId}/links`, payload),
  getTaskAttachments: (taskId) =>
    apiGet(`/api/helpdesk/tasks/${taskId}/attachments`),
  uploadTaskAttachment: (taskId, formData) =>
    apiUpload(`/api/helpdesk/tasks/${taskId}/attachments`, formData),
  addTaskLink: (taskId, payload) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/links`, payload),
  getAttachmentDownloadUrl: (attachmentId) =>
    apiGet(`/api/helpdesk/attachments/${attachmentId}/download`),

  // Kanban, Calendar, My Work, Notifications & Reports
  getProjectKanban: (projectId) =>
    apiGet(`/api/helpdesk/projects/${projectId}/kanban`),
  getCalendarTasks: (startDate, endDate) =>
    apiGet('/api/helpdesk/calendar/tasks', { params: { startDate, endDate } }),
  downloadCalendarIcs: (params = {}) =>
    apiDownload('/api/helpdesk/calendar/tasks.ics', 'helpdesk-deadlines.ics', {
      params,
    }),
  getMyWork: () => apiGet('/api/helpdesk/my-work'),
  getNotifications: (params = {}) =>
    apiGet('/api/helpdesk/notifications', { params }),
  markNotificationRead: (id) =>
    apiPatch(`/api/helpdesk/notifications/${id}/read`),
  markAllNotificationsRead: () =>
    apiPatch('/api/helpdesk/notifications/read-all'),
  getReportSummary: (projectId) =>
    apiGet('/api/helpdesk/reports/summary', {
      params: projectId ? { projectId } : undefined,
    }),
  exportReportXlsx: (projectId) =>
    apiDownload('/api/helpdesk/reports/export', 'module3-helpdesk-report.xlsx', {
      params: projectId ? { projectId } : undefined,
    }),
};
