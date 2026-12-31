import { apiGet, apiPost, apiUpload } from '../../../lib/apiClient';
import { isDevAuthBypassEnabled } from '../../../lib/devAuthBypass';

async function getMockAttachmentsService() {
  const { devMockAttachmentsService } = await import('./devMockStore');
  return devMockAttachmentsService;
}

export const attachmentsService = {
  listTicketAttachments: async (ticketId, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).listTicketAttachments(ticketId);
    }
    return apiGet(`/api/helpdesk/tickets/${ticketId}/attachments`, { signal });
  },

  listTaskAttachments: async (taskId, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).listTaskAttachments(taskId);
    }
    return apiGet(`/api/helpdesk/tasks/${taskId}/attachments`, { signal });
  },

  uploadTicketAttachment: async (ticketId, formData) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).uploadTicketAttachment(
        ticketId,
        formData
      );
    }
    return apiUpload(`/api/helpdesk/tickets/${ticketId}/attachments`, formData);
  },

  uploadTaskAttachment: async (taskId, formData) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).uploadTaskAttachment(
        taskId,
        formData
      );
    }
    return apiUpload(`/api/helpdesk/tasks/${taskId}/attachments`, formData);
  },

  addTicketLink: async (ticketId, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).addTicketLink(ticketId, payload);
    }
    const body = {
      url: payload?.url ?? payload?.link_url,
      ...(payload?.title !== undefined ? { title: payload.title } : {}),
    };
    return apiPost(`/api/helpdesk/tickets/${ticketId}/links`, body);
  },

  addTaskLink: async (taskId, payload) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).addTaskLink(taskId, payload);
    }
    const body = {
      url: payload?.url ?? payload?.link_url,
      ...(payload?.title !== undefined ? { title: payload.title } : {}),
    };
    return apiPost(`/api/helpdesk/tasks/${taskId}/links`, body);
  },

  getAttachmentDownloadUrl: async (attachmentId, { signal } = {}) => {
    if (import.meta.env.DEV && isDevAuthBypassEnabled()) {
      return (await getMockAttachmentsService()).getAttachmentDownloadUrl(
        attachmentId
      );
    }
    return apiGet(`/api/helpdesk/attachments/${attachmentId}/download`, {
      signal,
    });
  },
};
