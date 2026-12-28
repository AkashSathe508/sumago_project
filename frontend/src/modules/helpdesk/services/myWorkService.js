import { apiGet } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

export const myWorkService = {
  getMyWork: async ({ signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      const { devMockMyWorkService } = await import('./devMockStore');
      return devMockMyWorkService.getMyWork();
    }
    return apiGet('/api/helpdesk/my-work', { signal });
  },
};
