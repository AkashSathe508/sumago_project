import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiMocks = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiUpload: vi.fn(),
}));

vi.mock('../lib/apiClient', () => ({
  API_BASE_URL: 'http://localhost:5000',
  apiGet: apiMocks.apiGet,
  apiPost: apiMocks.apiPost,
  apiUpload: apiMocks.apiUpload,
  apiPatch: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn(),
  apiDownload: vi.fn(),
  configureApiAuthHandlers: vi.fn(),
}));

vi.mock('../lib/supabaseClient', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signOut: vi.fn().mockResolvedValue({}),
    },
  },
  getSupabaseAccessToken: vi.fn().mockResolvedValue(null),
  refreshSupabaseAccessToken: vi.fn().mockResolvedValue(null),
}));

import {
  ACCEPT_ATTR,
  ALLOWED_ATTACHMENT_MIME_TYPES,
  MAX_ATTACHMENT_BYTES,
  formatFileSize,
  isImageMimeType,
  validateAttachmentFile,
  validateExternalLink,
} from '../modules/helpdesk/utils/attachmentValidation';
import {
  cleanupMockAttachmentObjectUrls,
  devMockAttachmentsService,
} from '../modules/helpdesk/services/devMockStore';
import { attachmentsService } from '../modules/helpdesk/services/attachmentsService';
import { helpdeskApi } from '../modules/helpdesk/services/helpdeskApi';
import { helpdeskQueryKeys } from '../modules/helpdesk/hooks/queryKeys';
import {
  useAddLinkMutation,
  useAttachmentSignedUrlQuery,
  useAttachmentsQuery,
  useFetchDownloadUrlMutation,
  useUploadAttachmentMutation,
} from '../modules/helpdesk/hooks/useAttachmentsQueries';
import { AuthProvider } from '../context/AuthContext';

const SEED_TICKET_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SEED_TASK_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    );
  };
}

describe('M3-09 Attachment Validation Utilities', () => {
  it('enforces exact allowed MIME types, 10 MB limit, and HTTP/HTTPS external links', () => {
    expect(MAX_ATTACHMENT_BYTES).toBe(10 * 1024 * 1024);
    expect(ALLOWED_ATTACHMENT_MIME_TYPES).toEqual([
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]);
    expect(ACCEPT_ATTR).toContain('image/png');

    expect(isImageMimeType('image/jpeg')).toBe(true);
    expect(isImageMimeType('application/pdf')).toBe(false);
    expect(formatFileSize(1536)).toBe('1.5 KB');

    const validPng = new File(['hello'], 'shot.png', { type: 'image/png' });
    expect(validateAttachmentFile(validPng)).toEqual({ valid: true, error: null });

    const invalidExe = new File(['x'], 'run.exe', {
      type: 'application/x-msdownload',
    });
    expect(validateAttachmentFile(invalidExe).valid).toBe(false);

    const oversized = {
      name: 'huge.pdf',
      type: 'application/pdf',
      size: MAX_ATTACHMENT_BYTES + 1,
    };
    expect(validateAttachmentFile(oversized).valid).toBe(false);

    expect(validateExternalLink('https://example.com/docs').valid).toBe(true);
    expect(validateExternalLink('http://localhost:3000/test').valid).toBe(true);
    expect(validateExternalLink('javascript:alert(1)').valid).toBe(false);
    expect(validateExternalLink('ftp://example.com/file').valid).toBe(false);
    expect(validateExternalLink('not-a-url').valid).toBe(false);
  });
});

describe('M3-09 Mock Attachment Service (devMockStore)', () => {
  afterEach(() => {
    cleanupMockAttachmentObjectUrls();
  });

  it('lists seed attachments including image, document, and external links', async () => {
    const ticketRes = await devMockAttachmentsService.listTicketAttachments(
      SEED_TICKET_ID
    );
    expect(ticketRes.data.some((a) => a.file_type === 'image/png')).toBe(true);
    expect(ticketRes.data.some((a) => a.attachment_type === 'link')).toBe(true);

    const taskRes = await devMockAttachmentsService.listTaskAttachments(
      SEED_TASK_ID
    );
    expect(taskRes.data.some((a) => a.file_type === 'application/pdf')).toBe(true);
    expect(taskRes.data.some((a) => a.attachment_type === 'link')).toBe(true);
  });

  it('uploads valid files, rejects invalid MIME or >10MB files, and validates links', async () => {
    const validForm = new FormData();
    validForm.append(
      'file',
      new File(['notes'], 'notes.txt', { type: 'text/plain' })
    );
    const uploaded = await devMockAttachmentsService.uploadTicketAttachment(
      SEED_TICKET_ID,
      validForm
    );
    expect(uploaded.data.file_name).toBe('notes.txt');
    expect(uploaded.data.attachment_type).toBe('file');

    const badMimeForm = new FormData();
    badMimeForm.append(
      'file',
      new File(['<svg/>'], 'vector.svg', { type: 'image/svg+xml' })
    );
    await expect(
      devMockAttachmentsService.uploadTicketAttachment(SEED_TICKET_ID, badMimeForm)
    ).rejects.toThrow(/unsupported file type/i);

    const fakeOversizedFile = new File(['x'], 'big.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(fakeOversizedFile, 'size', {
      value: MAX_ATTACHMENT_BYTES + 10,
    });
    const realOversizedForm = new FormData();
    realOversizedForm.append('file', fakeOversizedFile);
    await expect(
      devMockAttachmentsService.uploadTaskAttachment(SEED_TASK_ID, realOversizedForm)
    ).rejects.toThrow(/10 mb/i);

    const longTitle = 'A'.repeat(270);
    const addedLink = await devMockAttachmentsService.addTaskLink(SEED_TASK_ID, {
      url: 'https://sumago.example.com/spec',
      title: longTitle,
    });
    expect(addedLink.data.attachment_type).toBe('link');
    expect(addedLink.data.file_type).toBe('text/uri-list');
    expect(addedLink.data.file_size).toBeNull();
    expect(addedLink.data.file_name).toHaveLength(255);

    await expect(
      devMockAttachmentsService.addTicketLink(SEED_TICKET_ID, {
        url: 'javascript:alert(1)',
      })
    ).rejects.toThrow(/http/i);
  });

  it('returns download URL for files and rejects link records', async () => {
    const download = await devMockAttachmentsService.getAttachmentDownloadUrl(
      'att-dev-1001'
    );
    expect(download.data.signedUrl).toMatch(/^data:image\/png;base64,/);
    expect(download.data.expiresIn).toBe(600);

    await expect(
      devMockAttachmentsService.getAttachmentDownloadUrl('att-dev-1002')
    ).rejects.toThrow(/do not have downloadable storage files/i);
  });
});

describe('M3-09 Live Service Routes, helpdeskApi Delegation & TanStack Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('calls exact backend routes when Dev Auth Bypass is false and delegates from helpdeskApi', async () => {
    vi.stubEnv('VITE_DEV_AUTH_BYPASS', 'false');
    apiMocks.apiGet.mockResolvedValue({ data: [] });
    apiMocks.apiPost.mockResolvedValue({ data: { id: 'l1' } });
    apiMocks.apiUpload.mockResolvedValue({ data: { id: 'f1' } });

    const fd = new FormData();
    fd.append('file', new File(['a'], 'a.txt', { type: 'text/plain' }));

    await helpdeskApi.getTicketAttachments('tkt-1');
    expect(apiMocks.apiGet).toHaveBeenCalledWith(
      '/api/helpdesk/tickets/tkt-1/attachments',
      { signal: undefined }
    );

    await helpdeskApi.getTaskAttachments('tsk-1');
    expect(apiMocks.apiGet).toHaveBeenCalledWith(
      '/api/helpdesk/tasks/tsk-1/attachments',
      { signal: undefined }
    );

    await helpdeskApi.uploadTicketAttachment('tkt-1', fd);
    expect(apiMocks.apiUpload).toHaveBeenCalledWith(
      '/api/helpdesk/tickets/tkt-1/attachments',
      fd
    );

    await helpdeskApi.uploadTaskAttachment('tsk-1', fd);
    expect(apiMocks.apiUpload).toHaveBeenCalledWith(
      '/api/helpdesk/tasks/tsk-1/attachments',
      fd
    );

    await helpdeskApi.addTicketLink('tkt-1', {
      url: 'https://example.com',
      title: 'Docs',
    });
    expect(apiMocks.apiPost).toHaveBeenCalledWith(
      '/api/helpdesk/tickets/tkt-1/links',
      { url: 'https://example.com', title: 'Docs' }
    );

    await helpdeskApi.addTaskLink('tsk-1', {
      link_url: 'https://example.org',
    });
    expect(apiMocks.apiPost).toHaveBeenCalledWith(
      '/api/helpdesk/tasks/tsk-1/links',
      { url: 'https://example.org' }
    );

    await attachmentsService.getAttachmentDownloadUrl('att-9');
    expect(apiMocks.apiGet).toHaveBeenCalledWith(
      '/api/helpdesk/attachments/att-9/download',
      { signal: undefined }
    );
  });

  it('builds user-scoped query keys and runs hooks seamlessly under Dev Auth Bypass', async () => {
    vi.stubEnv('VITE_DEV_AUTH_BYPASS', 'true');

    expect(helpdeskQueryKeys.ticketAttachments('u-1', 't-1')).toEqual([
      'helpdesk',
      'u-1',
      'tickets',
      't-1',
      'attachments',
    ]);
    expect(helpdeskQueryKeys.taskAttachments('u-1', 'tsk-1')).toEqual([
      'helpdesk',
      'u-1',
      'tasks',
      'tsk-1',
      'attachments',
    ]);
    expect(helpdeskQueryKeys.attachmentSignedUrl('u-1', 'att-1')).toEqual([
      'helpdesk',
      'u-1',
      'attachments',
      'att-1',
      'download-url',
    ]);

    const wrapper = createWrapper();
    const { result } = renderHook(
      () => ({
        list: useAttachmentsQuery({
          entityType: 'ticket',
          entityId: SEED_TICKET_ID,
        }),
        signedUrl: useAttachmentSignedUrlQuery('att-dev-1001'),
        upload: useUploadAttachmentMutation({
          entityType: 'ticket',
          entityId: SEED_TICKET_ID,
        }),
        addLink: useAddLinkMutation({
          entityType: 'ticket',
          entityId: SEED_TICKET_ID,
        }),
        fetchDownload: useFetchDownloadUrlMutation(),
      }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.list.isSuccess).toBe(true);
      expect(result.current.signedUrl.isSuccess).toBe(true);
    });

    expect(result.current.list.data.length).toBeGreaterThanOrEqual(2);
    expect(result.current.signedUrl.data.signedUrl).toMatch(/^data:image\/png/);

    // Imperative download mutation works cleanly
    const dlResult = await result.current.fetchDownload.mutateAsync('att-dev-1003');
    expect(dlResult.signedUrl).toMatch(/^data:application\/pdf/);

    // Live axios helpers were never called in Dev Auth Bypass mode
    expect(apiMocks.apiGet).not.toHaveBeenCalled();
  });
});
