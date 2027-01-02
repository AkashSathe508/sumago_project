import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { notificationsService } from '../services/notificationsService';
import { normalizeNotificationsResponse } from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

export function useNotificationsQuery({
  unreadOnly = false,
  limit = 20,
  enabled = true,
  refetchInterval = 60000,
} = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(enabled && isAuthorized && hasRole(MODULE_3_ROLES));
  const params = { ...(unreadOnly ? { unreadOnly: 'true' } : {}), limit };

  return useQuery({
    queryKey: helpdeskQueryKeys.notifications(user?.id, params),
    queryFn: async ({ signal }) => {
      const res = await notificationsService.getNotifications(params, { signal });
      return normalizeNotificationsResponse(res);
    },
    enabled: canQuery,
    refetchInterval: canQuery ? refetchInterval : false,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (notificationId) => notificationsService.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.notificationsBase(user?.id),
      });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.notificationsBase(user?.id),
      });
    },
  });
}
