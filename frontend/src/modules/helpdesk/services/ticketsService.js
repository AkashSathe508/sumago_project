import { apiGet, apiPatch, apiPost } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

async function getMockTicketsService() {
  const { devMockTicketsService } = await import('./devMockStore');
  return devMockTicketsService;
}

export const ticketsService = {
  listTickets: async ({ signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).listTickets();
    }
    return apiGet('/api/helpdesk/tickets', { signal });
  },
  getTicketById: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).getTicketById(id);
    }
    return apiGet(`/api/helpdesk/tickets/${id}`, { signal });
  },
  createTicket: async (payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).createTicket(payload);
    }
    return apiPost('/api/helpdesk/tickets', payload);
  },
  assignTicket: async (id, assigned_to) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).assignTicket(id, assigned_to);
    }
    return apiPatch(`/api/helpdesk/tickets/${id}/assign`, { assigned_to });
  },
  updateTicketStatus: async (id, status) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).updateTicketStatus(id, status);
    }
    return apiPatch(`/api/helpdesk/tickets/${id}/status`, { status });
  },
  updateTicketPriority: async (id, priority) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).updateTicketPriority(id, priority);
    }
    return apiPatch(`/api/helpdesk/tickets/${id}/priority`, { priority });
  },
  getTicketHistory: async (id, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockTicketsService()).getTicketHistory(id);
    }
    return apiGet(`/api/helpdesk/tickets/${id}/history`, { signal });
  },
};
