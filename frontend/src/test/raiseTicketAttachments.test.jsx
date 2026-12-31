import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_PROJECT_MEMBERS,
  FIXTURE_PROJECTS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  createTicket: vi.fn(),
  listProjects: vi.fn(),
  getProjectMembers: vi.fn(),
  uploadTicketAttachment: vi.fn(),
  addTicketLink: vi.fn(),
}));

vi.mock('../lib/supabaseClient', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: mocks.getSession,
      onAuthStateChange: mocks.onAuthStateChange,
      signOut: vi.fn().mockResolvedValue({}),
    },
  },
  getSupabaseAccessToken: vi.fn().mockResolvedValue('tok'),
  refreshSupabaseAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('../lib/profileProvider', () => ({
  resolveCurrentUserProfile: mocks.resolveCurrentUserProfile,
}));

vi.mock('../modules/helpdesk/services/ticketsService', () => ({
  ticketsService: {
    createTicket: mocks.createTicket,
  },
}));

vi.mock('../modules/helpdesk/services/projectsService', () => ({
  projectsService: {
    listProjects: mocks.listProjects,
    getProjectMembers: mocks.getProjectMembers,
  },
}));

vi.mock('../modules/helpdesk/services/attachmentsService', () => ({
  attachmentsService: {
    uploadTicketAttachment: mocks.uploadTicketAttachment,
    addTicketLink: mocks.addTicketLink,
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { RaiseTicketModal } from '../modules/helpdesk/components/RaiseTicketModal';
import { helpdeskQueryKeys } from '../modules/helpdesk/hooks/queryKeys';
import { MAX_ATTACHMENT_BYTES } from '../modules/helpdesk/utils/attachmentValidation';

function renderRaiseModal({
  profile = TEST_PROFILES.employee,
  isOpen = true,
  onClose = vi.fn(),
} = {}) {
  mocks.getSession.mockResolvedValue({
    data: {
      session: {
        access_token: 'tok',
        user: { id: profile.id, email: profile.email },
      },
    },
    error: null,
  });
  mocks.resolveCurrentUserProfile.mockResolvedValue({
    status: 'resolved',
    profile,
  });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

  const utils = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <RaiseTicketModal isOpen={isOpen} onClose={onClose} />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );

  return { ...utils, queryClient, invalidateSpy, onClose };
}

function makeFile(name, type, sizeBytes = 1024) {
  const file = new File(['sample'], name, { type });
  if (sizeBytes !== 6) {
    Object.defineProperty(file, 'size', { value: sizeBytes });
  }
  return file;
}

describe('RaiseTicketModal — M3-09 Attachment Staging & Submission Sequence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.listProjects.mockResolvedValue({ data: FIXTURE_PROJECTS });
    mocks.getProjectMembers.mockResolvedValue({ data: FIXTURE_PROJECT_MEMBERS });
    mocks.createTicket.mockResolvedValue({
      data: {
        id: 'created-tkt-901',
        ticket_code: 'TKT-1901',
        title: 'API gateway timeout',
        status: 'open',
      },
    });
    mocks.uploadTicketAttachment.mockResolvedValue({
      success: true,
      data: { id: 'att-uploaded-1' },
    });
    mocks.addTicketLink.mockResolvedValue({
      success: true,
      data: { id: 'att-link-1' },
    });
  });

  it('stages multiple valid files, rejects invalid MIME types and >10MB files without discarding valid ones, and allows removal before upload', async () => {
    const user = userEvent.setup({ delay: null });
    renderRaiseModal();

    const fileInput = await screen.findByLabelText(/select files to attach/i);
    const imgFile = makeFile('trace.png', 'image/png', 2048);
    const pdfFile = makeFile('logs.pdf', 'application/pdf', 4096);
    const exeFile = makeFile('installer.exe', 'application/x-msdownload', 1024);
    const oversizedFile = makeFile(
      'huge-dump.pdf',
      'application/pdf',
      MAX_ATTACHMENT_BYTES + 10
    );

    fireEvent.change(fileInput, {
      target: { files: [imgFile, exeFile, oversizedFile, pdfFile] },
    });

    // Valid files are staged; invalid ones reported cleanly
    expect(screen.getByText('trace.png')).toBeInTheDocument();
    expect(screen.getByText('logs.pdf')).toBeInTheDocument();
    expect(screen.getByText(/huge-dump\.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/staged files \(2\)/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/unsupported file type/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds the 10 mb/i);

    // No attachment upload happens while filling the form
    expect(mocks.uploadTicketAttachment).not.toHaveBeenCalled();
    expect(mocks.addTicketLink).not.toHaveBeenCalled();

    // Remove one staged file cleanly
    await user.click(screen.getByRole('button', { name: 'Remove trace.png' }));
    expect(screen.queryByText('trace.png')).not.toBeInTheDocument();
    expect(screen.getByText(/staged files \(1\)/i)).toBeInTheDocument();
  });

  it('stages valid HTTP/HTTPS links, rejects invalid protocols/long titles, and allows removal', async () => {
    const user = userEvent.setup({ delay: null });
    renderRaiseModal();

    const urlInput = await screen.findByLabelText(/^web url$/i);
    const titleInput = screen.getByLabelText(/link title \(optional\)/i);
    const addLinkBtn = screen.getByRole('button', { name: /^add link$/i });

    // Reject javascript: or ftp: URLs
    fireEvent.change(urlInput, {
      target: { value: 'ftp://files.example.com/dump' },
    });
    await user.click(addLinkBtn);
    expect(
      screen.getByText(/external links must start with http:\/\/ or https:\/\//i)
    ).toBeInTheDocument();
    expect(mocks.addTicketLink).not.toHaveBeenCalled();

    // Reject title > 255 characters
    fireEvent.change(urlInput, {
      target: { value: 'https://status.example.com/incident/42' },
    });
    fireEvent.change(titleInput, { target: { value: 'A'.repeat(256) } });
    await user.click(addLinkBtn);
    expect(
      screen.getByText(/title must not exceed 255 characters/i)
    ).toBeInTheDocument();

    // Stage valid link
    fireEvent.change(titleInput, { target: { value: 'Incident Dashboard' } });
    await user.click(addLinkBtn);

    expect(screen.getByText('Incident Dashboard')).toBeInTheDocument();
    expect(
      screen.getByText('https://status.example.com/incident/42')
    ).toBeInTheDocument();
    expect(screen.getByText(/staged links \(1\)/i)).toBeInTheDocument();
    expect(mocks.addTicketLink).not.toHaveBeenCalled();

    // Remove staged link
    await user.click(
      screen.getByRole('button', { name: 'Remove Incident Dashboard' })
    );
    expect(screen.queryByText(/staged links/i)).not.toBeInTheDocument();
  });

  it('creates ticket first once, then uploads staged files and adds links sequentially, and invalidates queries before closing', async () => {
    const user = userEvent.setup();
    const orderLog = [];

    mocks.createTicket.mockImplementation(async (payload) => {
      orderLog.push(`createTicket:${payload.title}`);
      return {
        data: {
          id: 'created-tkt-901',
          ticket_code: 'TKT-1901',
          title: payload.title,
          status: 'open',
        },
      };
    });
    mocks.uploadTicketAttachment.mockImplementation(async (ticketId, formData) => {
      const f = formData.get('file');
      orderLog.push(`uploadFile:${ticketId}:${f.name}`);
      return { success: true, data: { id: `att-${f.name}` } };
    });
    mocks.addTicketLink.mockImplementation(async (ticketId, payload) => {
      orderLog.push(`addLink:${ticketId}:${payload.url}`);
      return { success: true, data: { id: `link-${payload.title || 'x'}` } };
    });

    const onClose = vi.fn();
    const { invalidateSpy } = renderRaiseModal({ onClose });

    fireEvent.change(await screen.findByLabelText(/subject \/ title/i), {
      target: { value: 'API gateway timeout' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: '504 responses on auth callback' },
    });

    const fileInput = screen.getByLabelText(/select files to attach/i);
    fireEvent.change(fileInput, {
      target: {
        files: [
          makeFile('har-preview.png', 'image/png', 1500),
          makeFile('trace.txt', 'text/plain', 800),
        ],
      },
    });

    fireEvent.change(screen.getByLabelText(/^web url$/i), {
      target: { value: 'https://logs.example.com/123' },
    });
    fireEvent.change(screen.getByLabelText(/link title \(optional\)/i), {
      target: { value: 'Logs' },
    });
    await user.click(screen.getByRole('button', { name: /^add link$/i }));

    await user.click(screen.getByRole('button', { name: /submit ticket/i }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    expect(mocks.createTicket).toHaveBeenCalledTimes(1);
    // Ticket creation payload must NOT contain files/links
    expect(mocks.createTicket.mock.calls[0][0]).not.toHaveProperty('files');
    expect(mocks.createTicket.mock.calls[0][0]).not.toHaveProperty('attachments');
    expect(mocks.createTicket.mock.calls[0][0]).not.toHaveProperty('links');

    expect(orderLog).toEqual([
      'createTicket:API gateway timeout',
      'uploadFile:created-tkt-901:har-preview.png',
      'uploadFile:created-tkt-901:trace.txt',
      'addLink:created-tkt-901:https://logs.example.com/123',
    ]);

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: helpdeskQueryKeys.ticketAttachments(
        TEST_PROFILES.employee.id,
        'created-tkt-901'
      ),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: helpdeskQueryKeys.ticket(
        TEST_PROFILES.employee.id,
        'created-tkt-901'
      ),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: helpdeskQueryKeys.tickets(TEST_PROFILES.employee.id),
    });
  });

  it('handles partial file and link failures cleanly and retries only failed items without creating a duplicate ticket', async () => {
    const user = userEvent.setup({ delay: null });
    const onClose = vi.fn();

    mocks.uploadTicketAttachment
      .mockResolvedValueOnce({ success: true, data: { id: 'att-ok-1' } })
      .mockRejectedValueOnce(new Error('Storage upload timed out'))
      .mockResolvedValueOnce({ success: true, data: { id: 'att-ok-2' } });

    mocks.addTicketLink
      .mockRejectedValueOnce(new Error('Upstream link validator error'))
      .mockResolvedValueOnce({ success: true, data: { id: 'att-link-ok' } });

    renderRaiseModal({ onClose });

    fireEvent.change(await screen.findByLabelText(/subject \/ title/i), {
      target: { value: 'Partial upload test' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Testing retry without duplicate ticket' },
    });

    fireEvent.change(screen.getByLabelText(/select files to attach/i), {
      target: {
        files: [
          makeFile('first.png', 'image/png', 1000),
          makeFile('second.pdf', 'application/pdf', 2000),
        ],
      },
    });

    fireEvent.change(screen.getByLabelText(/^web url$/i), {
      target: { value: 'https://runbook.example.com' },
    });
    await user.click(screen.getByRole('button', { name: /^add link$/i }));

    await user.click(screen.getByRole('button', { name: /submit ticket/i }));

    // Ticket created once, modal stays open showing created code and failures
    expect(
      await screen.findByText(/ticket TKT-1901 was created successfully/i)
    ).toBeInTheDocument();
    expect(mocks.createTicket).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    expect(screen.getByText('Uploaded')).toBeInTheDocument();
    expect(screen.getByText('Storage upload timed out')).toBeInTheDocument();
    expect(
      screen.getByText('Upstream link validator error')
    ).toBeInTheDocument();

    // Retry only failed items
    mocks.uploadTicketAttachment.mockClear();
    mocks.addTicketLink.mockClear();
    mocks.uploadTicketAttachment.mockResolvedValueOnce({
      success: true,
      data: { id: 'att-ok-2' },
    });
    mocks.addTicketLink.mockResolvedValueOnce({
      success: true,
      data: { id: 'att-link-ok' },
    });

    await user.click(
      screen.getByRole('button', { name: /retry failed attachments/i })
    );

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    // Ticket creation MUST NOT run a second time
    expect(mocks.createTicket).toHaveBeenCalledTimes(1);
    // first.png was already uploaded, so only second.pdf and the failed link run on retry
    expect(mocks.uploadTicketAttachment).toHaveBeenCalledTimes(1);
    expect(mocks.uploadTicketAttachment.mock.calls[0][1].get('file').name).toBe(
      'second.pdf'
    );
    expect(mocks.addTicketLink).toHaveBeenCalledTimes(1);
  });

  it('preserves user form values and staged attachments if ticket creation fails, and prevents duplicate submission on rapid clicks', async () => {
    const user = userEvent.setup({ delay: null });
    const onClose = vi.fn();

    mocks.createTicket.mockRejectedValueOnce(new Error('Database unavailable'));

    renderRaiseModal({ onClose });

    const titleInput = await screen.findByLabelText(/subject \/ title/i);
    const descInput = screen.getByLabelText(/description/i);
    fireEvent.change(titleInput, { target: { value: 'Preserve staged data' } });
    fireEvent.change(descInput, {
      target: { value: 'Initial failure must keep attachments' },
    });

    fireEvent.change(screen.getByLabelText(/select files to attach/i), {
      target: { files: [makeFile('kept-evidence.png', 'image/png', 1024)] },
    });
    fireEvent.change(screen.getByLabelText(/^web url$/i), {
      target: { value: 'https://kept.example.com/logs' },
    });
    await user.click(screen.getByRole('button', { name: /^add link$/i }));

    await user.click(screen.getByRole('button', { name: /submit ticket/i }));

    expect(await screen.findByText('Database unavailable')).toBeInTheDocument();
    expect(titleInput).toHaveValue('Preserve staged data');
    expect(screen.getByText('kept-evidence.png')).toBeInTheDocument();
    expect(
      screen.getByText('https://kept.example.com/logs')
    ).toBeInTheDocument();
    expect(mocks.uploadTicketAttachment).not.toHaveBeenCalled();
    expect(mocks.addTicketLink).not.toHaveBeenCalled();

    // Now simulate delayed ticket creation + rapid double click
    let resolveCreate;
    mocks.createTicket.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        })
    );

    const submitBtn = screen.getByRole('button', { name: /submit ticket/i });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mocks.createTicket).toHaveBeenCalledTimes(2); // 1 initial fail + 1 retry (NOT 3!)
    });

    resolveCreate({
      data: {
        id: 'created-tkt-902',
        ticket_code: 'TKT-1902',
        title: 'Preserve staged data',
        status: 'open',
      },
    });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
    expect(mocks.uploadTicketAttachment).toHaveBeenCalledTimes(1);
    expect(mocks.addTicketLink).toHaveBeenCalledTimes(1);
  });

  it('blocks accidental modal dismissal via close button, backdrop, and Escape while failed attachments remain, supports explicit discard confirmation, and retries only failed items', async () => {
    const user = userEvent.setup({ delay: null });
    const onClose = vi.fn();

    mocks.uploadTicketAttachment
      .mockResolvedValueOnce({ success: true, data: { id: 'att-ok-keep' } })
      .mockRejectedValueOnce(new Error('Network interrupted'));

    renderRaiseModal({ onClose });

    fireEvent.change(await screen.findByLabelText(/subject \/ title/i), {
      target: { value: 'Accidental close protection' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Ensure failed attachments are not lost' },
    });

    fireEvent.change(screen.getByLabelText(/select files to attach/i), {
      target: {
        files: [
          makeFile('uploaded-ok.png', 'image/png', 1000),
          makeFile('needs-retry.pdf', 'application/pdf', 2000),
        ],
      },
    });

    await user.click(screen.getByRole('button', { name: /submit ticket/i }));

    expect(
      await screen.findByText(/ticket TKT-1901 was created successfully/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Network interrupted')).toBeInTheDocument();

    // 1. Close button must be blocked
    await user.click(screen.getByRole('button', { name: /close modal/i }));
    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByText(/this dialog stays open so you do not lose failed attachments/i)
    ).toBeInTheDocument();

    // 2. Backdrop click must be blocked
    await user.click(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();

    // 3. Escape key must be blocked
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    // Failed item and retry interface remain intact
    expect(screen.getByText('needs-retry.pdf')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /retry failed attachments/i })
    ).toBeInTheDocument();

    // 4. Opening Discard confirmation and cancelling ("Back to Retry") keeps failed items
    await user.click(
      screen.getByRole('button', { name: /discard remaining/i })
    );
    expect(
      screen.getByText(/discard remaining attachments\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/has already been created and saved/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /back to retry/i }));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('needs-retry.pdf')).toBeInTheDocument();

    // 5. Retrying still uploads ONLY the failed file and never calls createTicket again
    mocks.uploadTicketAttachment.mockClear();
    mocks.uploadTicketAttachment.mockResolvedValueOnce({
      success: true,
      data: { id: 'att-retried-ok' },
    });

    await user.click(
      screen.getByRole('button', { name: /retry failed attachments/i })
    );

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
    expect(mocks.createTicket).toHaveBeenCalledTimes(1);
    expect(mocks.uploadTicketAttachment).toHaveBeenCalledTimes(1);
    expect(mocks.uploadTicketAttachment.mock.calls[0][1].get('file').name).toBe(
      'needs-retry.pdf'
    );
  });

  it('requires explicit confirmation to discard failed attachments and allows normal dismissal before ticket creation', async () => {
    const user = userEvent.setup({ delay: null });
    const onClose = vi.fn();

    // First verify normal dismissal works before any ticket is created
    const { rerender } = renderRaiseModal({ onClose, isOpen: true });
    await screen.findByLabelText(/subject \/ title/i);
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Reopen and trigger partial failure, then explicitly confirm discard
    onClose.mockClear();
    mocks.uploadTicketAttachment.mockRejectedValueOnce(new Error('Bucket quota exceeded'));
    rerender(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <AuthProvider>
          <ToastProvider>
            <RaiseTicketModal isOpen onClose={onClose} />
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    );

    fireEvent.change(await screen.findByLabelText(/subject \/ title/i), {
      target: { value: 'Explicit discard flow' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Confirming discard exits cleanly' },
    });
    fireEvent.change(screen.getByLabelText(/select files to attach/i), {
      target: { files: [makeFile('discard-me.txt', 'text/plain', 512)] },
    });

    await user.click(screen.getByRole('button', { name: /submit ticket/i }));
    expect(await screen.findByText('Bucket quota exceeded')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /discard remaining/i })
    );
    const dialogs = screen.getAllByRole('dialog');
    const confirmDialog = dialogs[dialogs.length - 1];
    const confirmButtons = confirmDialog.querySelectorAll('button');
    const discardConfirmBtn = Array.from(confirmButtons).find((b) =>
      /discard remaining/i.test(b.textContent || '')
    );
    await user.click(discardConfirmBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mocks.createTicket).toHaveBeenCalledTimes(1);
  });
});
