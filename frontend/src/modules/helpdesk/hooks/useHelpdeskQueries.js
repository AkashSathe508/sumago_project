import { useQuery } from '@tanstack/react-query';
import { helpdeskApi } from '../services/helpdeskApi';

export const helpdeskQueryKeys = {
  all: ['helpdesk'],
  myWork: () => ['helpdesk', 'my-work'],
  tickets: () => ['helpdesk', 'tickets'],
  ticket: (id) => ['helpdesk', 'tickets', id],
  projects: () => ['helpdesk', 'projects'],
  project: (id) => ['helpdesk', 'projects', id],
  tasks: () => ['helpdesk', 'tasks'],
  task: (id) => ['helpdesk', 'tasks', id],
  notifications: (params) => ['helpdesk', 'notifications', params],
  reportSummary: (projectId) => ['helpdesk', 'reports', 'summary', projectId || 'all'],
};

/**
 * Query hooks prepared for Phase 2+ live API wiring.
 * Disabled by default until enabled explicitly by authenticated views.
 */
export function useMyWorkQuery({ enabled = false } = {}) {
  return useQuery({
    queryKey: helpdeskQueryKeys.myWork(),
    queryFn: helpdeskApi.getMyWork,
    enabled,
  });
}

export function useTicketsQuery({ enabled = false } = {}) {
  return useQuery({
    queryKey: helpdeskQueryKeys.tickets(),
    queryFn: helpdeskApi.getTickets,
    enabled,
  });
}

export function useTasksQuery({ enabled = false } = {}) {
  return useQuery({
    queryKey: helpdeskQueryKeys.tasks(),
    queryFn: helpdeskApi.getTasks,
    enabled,
  });
}
