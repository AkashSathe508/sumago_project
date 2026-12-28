import { apiDelete, apiGet, apiPatch, apiPost } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

async function getMockTaskServices() {
  return import('./devMockStore');
}

export const tasksService = {
  listTasks: async ({ signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.listTasks();
    }
    return apiGet('/api/helpdesk/tasks', { signal });
  },
  getTaskById: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.getTaskById(id);
    }
    return apiGet(`/api/helpdesk/tasks/${id}`, { signal });
  },
  createTask: async (payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.createTask(payload);
    }
    return apiPost('/api/helpdesk/tasks', payload);
  },
  updateTask: async (id, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.updateTask(id, payload);
    }
    return apiPatch(`/api/helpdesk/tasks/${id}`, payload);
  },
  assignTask: async (id, assigned_to) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.assignTask(id, assigned_to);
    }
    return apiPatch(`/api/helpdesk/tasks/${id}/assign`, { assigned_to });
  },
  updateTaskStatus: async (id, status) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.updateTaskStatus(id, status);
    }
    return apiPatch(`/api/helpdesk/tasks/${id}/status`, { status });
  },
  deleteTask: async (id) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.deleteTask(id);
    }
    return apiDelete(`/api/helpdesk/tasks/${id}`);
  },
  restoreTask: async (id) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.restoreTask(id);
    }
    return apiPatch(`/api/helpdesk/tasks/${id}/restore`);
  },
  getTaskHistory: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockTasksService.getTaskHistory(id);
    }
    return apiGet(`/api/helpdesk/tasks/${id}/history`, { signal });
  },
};

export const subtasksService = {
  listSubtasks: async (taskId, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockSubtasksService.listSubtasks(taskId);
    }
    return apiGet(`/api/helpdesk/tasks/${taskId}/subtasks`, { signal });
  },
  createSubtask: async (taskId, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockSubtasksService.createSubtask(taskId, payload);
    }
    return apiPost(`/api/helpdesk/tasks/${taskId}/subtasks`, payload);
  },
  updateSubtask: async (id, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockSubtasksService.updateSubtask(id, payload);
    }
    return apiPatch(`/api/helpdesk/tasks/subtasks/${id}`, payload);
  },
  deleteSubtask: async (id) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTaskServices()).devMockSubtasksService.deleteSubtask(id);
    }
    return apiDelete(`/api/helpdesk/tasks/subtasks/${id}`);
  },
};
