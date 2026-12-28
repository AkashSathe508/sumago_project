import {
  apiDownload,
  apiGet,
  apiPatch,
  apiPost,
  apiUpload,
} from '../../../lib/apiClient';
import { myWorkService } from './myWorkService';
import { notificationsService } from './notificationsService';
import { ticketsService } from './ticketsService';
import { projectsService } from './projectsService';
import { subtasksService, tasksService } from './tasksService';

/**
 * Unified Module 3 Backend API Adapters (/api/helpdesk/*)
 * Every endpoint maps 1:1 to backend/src/routes/*.js.
 */
export const helpdeskApi = {
  // Auth check
  checkAuth: () => apiGet('/api/helpdesk/auth-check'),

  // Projects & Members
  getProjects: (opts) => projectsService.listProjects(opts),
  getProjectById: (id, opts) => projectsService.getProjectById(id, opts),
  createProject: (payload) => projectsService.createProject(payload),
  updateProject: (id, payload) => projectsService.updateProject(id, payload),
  deleteProject: (id) => projectsService.deleteProject(id),
  getProjectMembers: (id, opts) => projectsService.getProjectMembers(id, opts),
  addProjectMember: (id, userId) => projectsService.addProjectMember(id, userId),
  removeProjectMember: (id, userId) =>
    projectsService.removeProjectMember(id, userId),

  // Tickets
  getTickets: (opts) => ticketsService.listTickets(opts),
  getTicketById: (id, opts) => ticketsService.getTicketById(id, opts),
  createTicket: (payload) => ticketsService.createTicket(payload),
  assignTicket: (id, assigned_to) => ticketsService.assignTicket(id, assigned_to),
  updateTicketStatus: (id, status) =>
    ticketsService.updateTicketStatus(id, status),
  updateTicketPriority: (id, priority) =>
    ticketsService.updateTicketPriority(id, priority),
  getTicketComments: (id) => apiGet(`/api/helpdesk/tickets/${id}/comments`),
  addTicketComment: (id, comment) =>
    apiPost(`/api/helpdesk/tickets/${id}/comments`, { comment }),
  getTicketHistory: (id, opts) => ticketsService.getTicketHistory(id, opts),

  // Tasks, Subtasks, Time Logs & Comments (Phase 4 endpoints preserved for later wiring)
  getTasks: (opts) => tasksService.listTasks(opts),
  getTaskById: (id, opts) => tasksService.getTaskById(id, opts),
  createTask: (payload) => tasksService.createTask(payload),
  updateTask: (id, payload) => tasksService.updateTask(id, payload),
  assignTask: (id, assigned_to) => tasksService.assignTask(id, assigned_to),
  updateTaskStatus: (id, status) => tasksService.updateTaskStatus(id, status),
  moveTask: (id, status) => apiPatch(`/api/helpdesk/tasks/${id}/move`, { status }),
  deleteTask: (id) => tasksService.deleteTask(id),
  restoreTask: (id) => tasksService.restoreTask(id),
  getTaskHistory: (id, opts) => tasksService.getTaskHistory(id, opts),
  getSubtasks: (taskId, opts) => subtasksService.listSubtasks(taskId, opts),
  createSubtask: (taskId, payload) =>
    subtasksService.createSubtask(taskId, payload),
  updateSubtask: (id, payload) => subtasksService.updateSubtask(id, payload),
  deleteSubtask: (id) => subtasksService.deleteSubtask(id),
  getTaskComments: (taskId) => apiGet(`/api/helpdesk/tasks/${taskId}/comments`),
  addTaskComment: (taskId, comment) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/comments`, { comment }),
  toggleTaskTimer: (id, action) =>
    apiPost(`/api/helpdesk/tasks/${id}/timer`, { action }),
  addManualTimeLog: (taskId, payload) =>
    apiPost(`/api/helpdesk/tasks/${taskId}/time-logs`, payload),
  getTaskTimeLogs: (taskId) => apiGet(`/api/helpdesk/tasks/${taskId}/time-logs`),

  // Attachments & Links (Phase 4)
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
  getMyWork: (opts) => myWorkService.getMyWork(opts),
  getNotifications: (params = {}, opts) =>
    notificationsService.getNotifications(params, opts),
  markNotificationRead: (id) => notificationsService.markAsRead(id),
  markAllNotificationsRead: () => notificationsService.markAllAsRead(),
  getReportSummary: (projectId) =>
    apiGet('/api/helpdesk/reports/summary', {
      params: projectId ? { projectId } : undefined,
    }),
  exportReportXlsx: (projectId) =>
    apiDownload('/api/helpdesk/reports/export', 'module3-helpdesk-report.xlsx', {
      params: projectId ? { projectId } : undefined,
    }),
};
