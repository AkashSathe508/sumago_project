import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { myWorkService } from '../services/myWorkService';
import { normalizeMyWorkResponse } from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

export function useMyWorkQuery({ enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(enabled && isAuthorized && hasRole(MODULE_3_ROLES));

  return useQuery({
    queryKey: helpdeskQueryKeys.myWork(user?.id),
    queryFn: async ({ signal }) => {
      const res = await myWorkService.getMyWork({ signal });
      return normalizeMyWorkResponse(res);
    },
    enabled: canQuery,
  });
}
