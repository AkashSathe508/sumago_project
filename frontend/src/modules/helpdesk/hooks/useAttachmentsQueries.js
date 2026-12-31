import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { attachmentsService } from '../services/attachmentsService';
import {
  normalizeItemResponse,
  normalizeListResponse,
} from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

function getAttachmentsQueryKey(userId, entityType, entityId) {
  return entityType === 'ticket'
    ? helpdeskQueryKeys.ticketAttachments(userId, entityId)
    : helpdeskQueryKeys.taskAttachments(userId, entityId);
}

export function useAttachmentsQuery({
  entityType,
  entityId,
  enabled = true,
} = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const isValidType = entityType === 'ticket' || entityType === 'task';
  const canQuery = Boolean(
    enabled && isValidType && entityId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: getAttachmentsQueryKey(user?.id, entityType, entityId),
    queryFn: async ({ signal }) => {
      const res =
        entityType === 'ticket'
          ? await attachmentsService.listTicketAttachments(entityId, { signal })
          : await attachmentsService.listTaskAttachments(entityId, { signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useAttachmentSignedUrlQuery(
  attachmentId,
  { enabled = true } = {}
) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && attachmentId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.attachmentSignedUrl(user?.id, attachmentId),
    queryFn: async ({ signal }) => {
      const res = await attachmentsService.getAttachmentDownloadUrl(
        attachmentId,
        { signal }
      );
      return normalizeItemResponse(res);
    },
    enabled: canQuery,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useUploadAttachmentMutation({ entityType, entityId }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (fileOrFormData) => {
      if (entityType !== 'ticket' && entityType !== 'task') {
        throw new Error('Invalid attachment entity type');
      }
      let formData = fileOrFormData;
      if (!(fileOrFormData instanceof FormData)) {
        formData = new FormData();
        if (fileOrFormData) {
          formData.append('file', fileOrFormData);
        }
      }
      const res =
        entityType === 'ticket'
          ? await attachmentsService.uploadTicketAttachment(entityId, formData)
          : await attachmentsService.uploadTaskAttachment(entityId, formData);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getAttachmentsQueryKey(user?.id, entityType, entityId),
      });
    },
  });
}

export function useAddLinkMutation({ entityType, entityId }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      if (entityType !== 'ticket' && entityType !== 'task') {
        throw new Error('Invalid attachment entity type');
      }
      const res =
        entityType === 'ticket'
          ? await attachmentsService.addTicketLink(entityId, payload)
          : await attachmentsService.addTaskLink(entityId, payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getAttachmentsQueryKey(user?.id, entityType, entityId),
      });
    },
  });
}

export function useFetchDownloadUrlMutation() {
  return useMutation({
    retry: false,
    mutationFn: async (attachmentId) => {
      const res = await attachmentsService.getAttachmentDownloadUrl(attachmentId);
      return normalizeItemResponse(res);
    },
  });
}
