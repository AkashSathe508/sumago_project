import { apiDelete, apiGet, apiPost, apiPut } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

async function getMockProjectsService() {
  const { devMockProjectsService } = await import('./devMockStore');
  return devMockProjectsService;
}

export const projectsService = {
  listProjects: async ({ signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).listProjects();
    }
    return apiGet('/api/helpdesk/projects', { signal });
  },
  getProjectById: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).getProjectById(id);
    }
    return apiGet(`/api/helpdesk/projects/${id}`, { signal });
  },
  createProject: async (payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).createProject(payload);
    }
    return apiPost('/api/helpdesk/projects', payload);
  },
  updateProject: async (id, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).updateProject(id, payload);
    }
    return apiPut(`/api/helpdesk/projects/${id}`, payload);
  },
  deleteProject: async (id) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).deleteProject(id);
    }
    return apiDelete(`/api/helpdesk/projects/${id}`);
  },
  getProjectMembers: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).getProjectMembers(id);
    }
    return apiGet(`/api/helpdesk/projects/${id}/members`, { signal });
  },
  addProjectMember: async (id, userId) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).addProjectMember(id, userId);
    }
    return apiPost(`/api/helpdesk/projects/${id}/members`, { userId });
  },
  removeProjectMember: async (id, userId) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockProjectsService()).removeProjectMember(id, userId);
    }
    return apiDelete(`/api/helpdesk/projects/${id}/members/${userId}`);
  },
};
