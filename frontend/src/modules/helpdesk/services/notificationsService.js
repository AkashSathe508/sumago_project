import { apiGet, apiPatch } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

async function getMockNotificationsService() {
  const { devMockNotificationsService } = await import('./devMockStore');
  return devMockNotificationsService;
}

export const notificationsService = {
  getNotifications: async (params = {}, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockNotificationsService()).getNotifications(params);
    }
    return apiGet('/api/helpdesk/notifications', { params, signal });
  },
  markAsRead: async (id) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockNotificationsService()).markAsRead(id);
    }
    return apiPatch(`/api/helpdesk/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockNotificationsService()).markAllAsRead();
    }
    return apiPatch('/api/helpdesk/notifications/read-all');
  },
};
