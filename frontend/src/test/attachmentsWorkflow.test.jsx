import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_PROJECT_MEMBERS,
  FIXTURE_PROJECTS,
  FIXTURE_SUBTASKS,
  FIXTURE_TASKS,
  FIXTURE_TICKETS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const SAMPLE_ATTACHMENTS = [
  {
    id: 'att-img-1',
    ticket_id: FIXTURE_TICKETS[0].id,
    task_id: null,
    uploaded_by: TEST_PROFILES.employee.id,
    uploaded_by_name: TEST_PROFILES.employee.full_name,
    file_name: 'error-screenshot.png',
    file_path: 'mock/error-screenshot.png',
    file_type: 'image/png',
    file_size: 24576,
    attachment_type: 'file',
    link_url: null,
    created_at: '2026-12-28T09:00:00Z',
  },
  {
    id: 'att-doc-2',
    ticket_id: FIXTURE_TICKETS[0].id,
    task_id: null,
    uploaded_by: TEST_PROFILES.manager.id,
    uploaded_by_name: TEST_PROFILES.manager.full_name,
    file_name: 'incident-report.pdf',
    file_path: 'mock/incident-report.pdf',
    file_type: 'application/pdf',
    file_size: 102400,
    attachment_type: 'file',
    link_url: null,
    created_at: '2026-12-28T08:00:00Z',
  },
  {
    id: 'att-link-3',
    ticket_id: FIXTURE_TICKETS[0].id,
    task_id: null,
    uploaded_by: TEST_PROFILES.manager.id,
    uploaded_by_name: TEST_PROFILES.manager.full_name,
    file_name: 'Auth Runbook',
    file_path: null,
    file_type: 'text/uri-list',
    file_size: null,
    attachment_type: 'link',
    link_url: 'https://docs.example.com/auth',
    created_at: '2026-12-28T07:00:00Z',
  },
];

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  getTicketById: vi.fn(),
  getTicketHistory: vi.fn(),
  getTaskById: vi.fn(),
  getTaskHistory: vi.fn(),
  listTasks: vi.fn(),
  listSubtasks: vi.fn(),
  listProjects: vi.fn(),
  getProjectById: vi.fn(),
  getProjectMembers: vi.fn(),
  listTicketAttachments: vi.fn(),
  listTaskAttachments: vi.fn(),
  uploadTicketAttachment: vi.fn(),
  uploadTaskAttachment: vi.fn(),
  addTicketLink: vi.fn(),
  addTaskLink: vi.fn(),
  getAttachmentDownloadUrl: vi.fn(),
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
    getTicketById: mocks.getTicketById,
    getTicketHistory: mocks.getTicketHistory,
  },
}));

vi.mock('../modules/helpdesk/services/tasksService', () => ({
  tasksService: {
    listTasks: mocks.listTasks,
    getTaskById: mocks.getTaskById,
    getTaskHistory: mocks.getTaskHistory,
  },
  subtasksService: {
    listSubtasks: mocks.listSubtasks,
  },
}));

vi.mock('../modules/helpdesk/services/projectsService', () => ({
  projectsService: {
    listProjects: mocks.listProjects,
    getProjectById: mocks.getProjectById,
    getProjectMembers: mocks.getProjectMembers,
  },
}));

vi.mock('../modules/helpdesk/services/attachmentsService', () => ({
  attachmentsService: {
    listTicketAttachments: mocks.listTicketAttachments,
    listTaskAttachments: mocks.listTaskAttachments,
    uploadTicketAttachment: mocks.uploadTicketAttachment,
    uploadTaskAttachment: mocks.uploadTaskAttachment,
    addTicketLink: mocks.addTicketLink,
    addTaskLink: mocks.addTaskLink,
    getAttachmentDownloadUrl: mocks.getAttachmentDownloadUrl,
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { TicketDetailPage } from '../modules/helpdesk/pages/TicketDetailPage';
import { TaskDetailPage } from '../modules/helpdesk/pages/TaskDetailPage';
import { MAX_ATTACHMENT_BYTES } from '../modules/helpdesk/utils/attachmentValidation';

function renderDetail(initialPath, profile = TEST_PROFILES.manager) {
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

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
              <Route path="/helpdesk/tickets/:id" element={<TicketDetailPage />} />
              <Route path="/helpdesk/tasks/:id" element={<TaskDetailPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('M3-09 Attachments UI & Page Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.listProjects.mockResolvedValue({ data: FIXTURE_PROJECTS });
    mocks.getProjectById.mockResolvedValue({ data: FIXTURE_PROJECTS[0] });
    mocks.getProjectMembers.mockResolvedValue({ data: FIXTURE_PROJECT_MEMBERS });
    mocks.getTicketById.mockResolvedValue({ data: FIXTURE_TICKETS[0] });
    mocks.getTicketHistory.mockResolvedValue({ data: [] });
    mocks.listTasks.mockResolvedValue({ data: FIXTURE_TASKS });
    mocks.getTaskById.mockResolvedValue({ data: FIXTURE_TASKS[0] });
    mocks.getTaskHistory.mockResolvedValue({ data: [] });
    mocks.listSubtasks.mockResolvedValue({ data: FIXTURE_SUBTASKS });
    mocks.listTicketAttachments.mockResolvedValue({ data: SAMPLE_ATTACHMENTS });
    mocks.listTaskAttachments.mockResolvedValue({
      data: SAMPLE_ATTACHMENTS.map((a) => ({
        ...a,
        ticket_id: null,
        task_id: FIXTURE_TASKS[0].id,
      })),
    });
    mocks.uploadTicketAttachment.mockResolvedValue({
      data: {
        id: 'att-new-1',
        file_name: 'notes.txt',
        file_type: 'text/plain',
        file_size: 120,
        attachment_type: 'file',
      },
    });
    mocks.addTicketLink.mockResolvedValue({
      data: {
        id: 'att-new-link',
        file_name: 'Debug Trace',
        file_type: 'text/uri-list',
        file_size: null,
        attachment_type: 'link',
        link_url: 'https://logs.example.com/trace/1',
      },
    });
    mocks.getAttachmentDownloadUrl.mockImplementation(async (attachmentId) => ({
      data: {
        signedUrl: `https://signed.example.com/${attachmentId}?token=fresh`,
        expiresIn: 600,
      },
    }));
  });

  it('renders ticket attachments, image thumbnails, preview modal, and fetches fresh signed URLs on download', async () => {
    const user = userEvent.setup();
    renderDetail(`/helpdesk/tickets/${FIXTURE_TICKETS[0].id}`, TEST_PROFILES.manager);

    expect(
      await screen.findByText('error-screenshot.png', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText('incident-report.pdf')).toBeInTheDocument();
    expect(screen.getByText('Auth Runbook')).toBeInTheDocument();

    // Link opens in new tab with rel="noopener noreferrer" and never hits download API
    const openLink = screen.getByRole('link', { name: /open link/i });
    expect(openLink).toHaveAttribute('href', 'https://docs.example.com/auth');
    expect(openLink).toHaveAttribute('target', '_blank');
    expect(openLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Image thumbnail requests signed URL and renders <img>
    const thumbImg = await screen.findByAltText(
      'error-screenshot.png',
      {},
      { timeout: 3000 }
    );
    expect(thumbImg).toHaveAttribute(
      'src',
      'https://signed.example.com/att-img-1?token=fresh'
    );

    // Clicking Preview opens ImagePreviewModal
    await user.click(screen.getByRole('button', { name: /^preview$/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('error-screenshot.png')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /^close$/i }));

    // Document download triggers a fresh download URL request
    mocks.getAttachmentDownloadUrl.mockClear();
    const downloadButtons = screen.getAllByRole('button', { name: /download/i });
    await user.click(downloadButtons[1]); // incident-report.pdf
    await waitFor(() => {
      expect(mocks.getAttachmentDownloadUrl).toHaveBeenCalledWith('att-doc-2');
    });
  });

  it('validates file MIME types and 10 MB limit, uploads valid files, and validates external links', async () => {
    const user = userEvent.setup();
    renderDetail(`/helpdesk/tickets/${FIXTURE_TICKETS[0].id}`, TEST_PROFILES.employee);

    await screen.findByText('error-screenshot.png', {}, { timeout: 3000 });

    const fileInput = screen.getByLabelText(/select files to upload/i);

    // Invalid MIME and oversized file are rejected client-side
    const badMime = new File(['<svg/>'], 'bad.svg', { type: 'image/svg+xml' });
    const tooLarge = new File(['x'], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(tooLarge, 'size', { value: MAX_ATTACHMENT_BYTES + 1 });
    const validFile = new File(['notes'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(fileInput, {
      target: { files: [badMime, tooLarge, validFile] },
    });

    await waitFor(() => {
      expect(mocks.uploadTicketAttachment).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText(/bad\.svg:/i)).toBeInTheDocument();
    expect(screen.getByText(/huge\.pdf:/i)).toBeInTheDocument();

    // External link validation & submission
    await user.click(screen.getByRole('button', { name: /add link/i }));
    await user.type(screen.getByLabelText(/web url/i), 'ftp://invalid.example.com');
    await user.click(screen.getByRole('button', { name: /save link/i }));
    expect(
      await screen.findByText(/must start with http:\/\/ or https:\/\//i)
    ).toBeInTheDocument();
    expect(mocks.addTicketLink).not.toHaveBeenCalled();

    const urlInput = screen.getByLabelText(/web url/i);
    await user.clear(urlInput);
    await user.type(urlInput, 'https://logs.example.com/trace/1');
    await user.type(screen.getByLabelText(/link title/i), 'Debug Trace');
    await user.click(screen.getByRole('button', { name: /save link/i }));

    await waitFor(() => {
      expect(mocks.addTicketLink).toHaveBeenCalledWith(FIXTURE_TICKETS[0].id, {
        url: 'https://logs.example.com/trace/1',
        title: 'Debug Trace',
      });
    });
  });

  it('renders loading, error with retry, and empty states cleanly', async () => {
    const user = userEvent.setup();
    mocks.listTicketAttachments.mockRejectedValueOnce(
      new Error('Storage unavailable')
    );

    renderDetail(`/helpdesk/tickets/${FIXTURE_TICKETS[0].id}`, TEST_PROFILES.manager);

    expect(
      await screen.findByText(/unable to load attachments/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/storage unavailable/i)).toBeInTheDocument();

    mocks.listTicketAttachments.mockResolvedValueOnce({ data: [] });
    await user.click(screen.getByRole('button', { name: /retry/i }));

    expect(
      await screen.findByText(/no attachments or links yet/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();
  });

  it('integrates attachments on Task Detail and enforces read-only view for subtask-only employees', async () => {
    // peerEmployee is a project member, NOT parent task assignee, ONLY assigned to subtask sub-2222
    mocks.listSubtasks.mockResolvedValue({ data: [FIXTURE_SUBTASKS[1]] });

    renderDetail(`/helpdesk/tasks/${FIXTURE_TASKS[0].id}`, TEST_PROFILES.peerEmployee);

    expect(
      await screen.findByText('incident-report.pdf', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/read-only access/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /upload files/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /add link/i })
    ).not.toBeInTheDocument();
  });
});
