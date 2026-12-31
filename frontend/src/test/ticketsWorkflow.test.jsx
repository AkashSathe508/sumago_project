import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_PROJECT_MEMBERS,
  FIXTURE_PROJECTS,
  FIXTURE_TICKETS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  listTickets: vi.fn(),
  getTicketById: vi.fn(),
  getTicketHistory: vi.fn(),
  createTicket: vi.fn(),
  assignTicket: vi.fn(),
  updateTicketStatus: vi.fn(),
  updateTicketPriority: vi.fn(),
  listProjects: vi.fn(),
  getProjectById: vi.fn(),
  getProjectMembers: vi.fn(),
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
    listTickets: mocks.listTickets,
    getTicketById: mocks.getTicketById,
    getTicketHistory: mocks.getTicketHistory,
    createTicket: mocks.createTicket,
    assignTicket: mocks.assignTicket,
    updateTicketStatus: mocks.updateTicketStatus,
    updateTicketPriority: mocks.updateTicketPriority,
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
    listTicketAttachments: vi.fn().mockResolvedValue({ data: [] }),
    uploadTicketAttachment: vi.fn(),
    addTicketLink: vi.fn(),
    getAttachmentDownloadUrl: vi.fn(),
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { TicketsListPage } from '../modules/helpdesk/pages/TicketsListPage';
import { TicketDetailPage } from '../modules/helpdesk/pages/TicketDetailPage';

function renderTickets(initialPath, profile = TEST_PROFILES.manager) {
  mocks.getSession.mockResolvedValue({
    data: { session: { access_token: 'tok', user: { id: profile.id, email: profile.email } } },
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
              <Route path="/helpdesk/tickets" element={<TicketsListPage />} />
              <Route path="/helpdesk/tickets/:id" element={<TicketDetailPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Ticket Management Workflows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.listTickets.mockResolvedValue({ data: FIXTURE_TICKETS });
    mocks.listProjects.mockResolvedValue({ data: FIXTURE_PROJECTS });
    mocks.getProjectById.mockResolvedValue({ data: FIXTURE_PROJECTS[0] });
    mocks.getProjectMembers.mockResolvedValue({ data: FIXTURE_PROJECT_MEMBERS });
    mocks.getTicketById.mockResolvedValue({ data: FIXTURE_TICKETS[1] });
    mocks.getTicketHistory.mockResolvedValue({
      data: [
        {
          id: 'hist-1',
          old_status: 'open',
          new_status: 'in_progress',
          changed_by_name: TEST_PROFILES.manager.full_name,
          remarks: 'Started diagnostics',
          created_at: '2026-12-26T09:00:00Z',
        },
      ],
    });
    mocks.createTicket.mockResolvedValue({
      data: {
        ...FIXTURE_TICKETS[0],
        id: 'new-tkt',
        ticket_code: 'TKT-1025',
        title: 'VPN certificate renewal',
      },
    });
    mocks.updateTicketStatus.mockResolvedValue({
      data: { ...FIXTURE_TICKETS[1], status: 'resolved' },
    });
    mocks.assignTicket.mockResolvedValue({
      data: { ...FIXTURE_TICKETS[1], assigned_to: TEST_PROFILES.peerEmployee.id },
    });
  });

  it('lists tickets, filters by status, and validates & creates a new ticket', async () => {
    const user = userEvent.setup();
    renderTickets('/helpdesk/tickets', TEST_PROFILES.employee);

    expect(
      await screen.findByText('TKT-1024', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText('TKT-1023')).toBeInTheDocument();

    // Filter by resolved
    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      'resolved'
    );
    expect(screen.getByText('TKT-1022')).toBeInTheDocument();
    expect(screen.queryByText('TKT-1024')).not.toBeInTheDocument();

    // Open Raise Ticket modal & validate empty submit
    await user.click(screen.getByRole('button', { name: /raise ticket/i }));
    await user.click(screen.getByRole('button', { name: /submit ticket/i }));
    expect(
      await screen.findByText(/ticket title is required/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/subject/i), 'VPN certificate renewal');
    await user.type(
      screen.getByLabelText(/description/i),
      'SSL cert expires next Monday.'
    );
    await user.click(screen.getByRole('button', { name: /submit ticket/i }));

    await waitFor(() => {
      expect(mocks.createTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'VPN certificate renewal',
          description: 'SSL cert expires next Monday.',
        })
      );
    });
  });

  it('displays SLA indicator, history timeline, and manager assignment/status transitions on Ticket Detail', async () => {
    const user = userEvent.setup();
    renderTickets(
      `/helpdesk/tickets/${FIXTURE_TICKETS[1].id}`,
      TEST_PROFILES.manager
    );

    expect(
      await screen.findByText('Attendance sync delay', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/overdue/i)).toBeInTheDocument();
    expect(
      await screen.findByText(
        /status changed from open to in_progress/i,
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();

    // Manager (as owning project manager or admin via admin/assignee controls) reassigns ticket
    const assignSelect = await screen.findByLabelText(
      /assign ticket/i,
      {},
      { timeout: 3000 }
    );
    await waitFor(() => {
      expect(assignSelect).not.toBeDisabled();
    });
    await user.selectOptions(assignSelect, TEST_PROFILES.peerEmployee.id);
    await user.click(screen.getByRole('button', { name: /assign user/i }));
    await waitFor(() => {
      expect(mocks.assignTicket).toHaveBeenCalledWith(
        FIXTURE_TICKETS[1].id,
        TEST_PROFILES.peerEmployee.id
      );
    });

    // Manager can pause work (mark pending)
    await user.click(screen.getByRole('button', { name: /mark pending/i }));
    await waitFor(() => {
      expect(mocks.updateTicketStatus).toHaveBeenCalledWith(
        FIXTURE_TICKETS[1].id,
        'pending'
      );
    });
  });

  it('surfaces backend 403 error cleanly when ticket status transition fails', async () => {
    const user = userEvent.setup();
    mocks.updateTicketStatus.mockRejectedValueOnce(
      new Error('You are not authorized to close this ticket')
    );

    // Assignee can click Resolve Ticket on an in_progress ticket
    renderTickets(
      `/helpdesk/tickets/${FIXTURE_TICKETS[1].id}`,
      TEST_PROFILES.employee
    );

    await screen.findByText('Attendance sync delay', {}, { timeout: 3000 });
    await user.click(screen.getByRole('button', { name: /resolve ticket/i }));

    expect(
      await screen.findByText(/you are not authorized to close this ticket/i)
    ).toBeInTheDocument();
  });
});
