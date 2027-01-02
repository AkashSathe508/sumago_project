import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_MY_WORK,
  FIXTURE_NOTIFICATIONS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  getNotifications: vi.fn(),
  markAsRead: vi.fn(),
  markAllAsRead: vi.fn(),
  getMyWork: vi.fn(),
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

vi.mock('../modules/helpdesk/services/notificationsService', () => ({
  notificationsService: {
    getNotifications: mocks.getNotifications,
    markAsRead: mocks.markAsRead,
    markAllAsRead: mocks.markAllAsRead,
  },
}));

vi.mock('../modules/helpdesk/services/myWorkService', () => ({
  myWorkService: {
    getMyWork: mocks.getMyWork,
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { Header } from '../common/Header';
import { MyWorkPage } from '../modules/helpdesk/pages/MyWorkPage';

function LocationProbe() {
  const loc = useLocation();
  return <div data-testid="current-location">{loc.pathname}</div>;
}

function renderWithProviders(ui, initialPath = '/helpdesk/my-work') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            {ui}
            <LocationProbe />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Header Notifications & My Work Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          access_token: 'tok',
          user: {
            id: TEST_PROFILES.employee.id,
            email: TEST_PROFILES.employee.email,
          },
        },
      },
      error: null,
    });
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.resolveCurrentUserProfile.mockResolvedValue({
      status: 'resolved',
      profile: TEST_PROFILES.employee,
    });
    mocks.getNotifications.mockResolvedValue({
      data: FIXTURE_NOTIFICATIONS,
      unread_count: 1,
    });
    mocks.markAsRead.mockResolvedValue({ data: { is_read: true } });
    mocks.markAllAsRead.mockResolvedValue({ data: { updated: 1 } });
    mocks.getMyWork.mockResolvedValue(FIXTURE_MY_WORK);
  });

  it('displays unread notifications, marks single notification read and navigates, and supports mark all read', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/helpdesk/my-work" element={<Header />} />
        <Route path="/helpdesk/tickets/:id" element={<div>Ticket Target</div>} />
      </Routes>
    );

    expect(
      await screen.findByLabelText('1 unread notifications', {}, { timeout: 3000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /notifications/i }));
    expect(
      await screen.findByText('Ticket TKT-1023 assigned', {}, { timeout: 3000 })
    ).toBeInTheDocument();

    // Mark all read
    await user.click(screen.getByRole('button', { name: /mark all read/i }));
    await waitFor(() => {
      expect(mocks.markAllAsRead).toHaveBeenCalledTimes(1);
    });

    // Click unread notification -> marks read and navigates to ticket detail
    await user.click(screen.getByText('Ticket TKT-1023 assigned'));
    await waitFor(() => {
      expect(mocks.markAsRead).toHaveBeenCalledWith('notif-1');
    });
    expect(screen.getByTestId('current-location')).toHaveTextContent(
      `/helpdesk/tickets/${FIXTURE_NOTIFICATIONS[0].entity_id}`
    );
  });

  it('handles empty notification state', async () => {
    const user = userEvent.setup();
    mocks.getNotifications.mockResolvedValue({ data: [], unread_count: 0 });

    renderWithProviders(<Header />);

    const bell = await screen.findByRole(
      'button',
      { name: /notifications/i },
      { timeout: 3000 }
    );
    await user.click(bell);
    expect(
      await screen.findByText(/no notifications yet/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();
  });

  it('renders My Work IST groups, filters items, and links subtasks to parent tasks', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MyWorkPage />);

    expect(
      await screen.findByText(
        'Verify webhook retry payload',
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'My Work' })
    ).toBeInTheDocument();
    expect(screen.getByText(/TKT-1023 — Attendance sync delay/i)).toBeInTheDocument();
    expect(
      screen.getByText('Implement ticket SLA countdown badge')
    ).toBeInTheDocument();

    // Subtask links to parent task /helpdesk/tasks/:task_id
    const subtaskLink = screen.getByRole('link', {
      name: /verify webhook retry payload/i,
    });
    expect(subtaskLink).toHaveAttribute(
      'href',
      `/helpdesk/tasks/${FIXTURE_MY_WORK.data.due_today[0].task_id}`
    );

    // Search filters down items
    await user.type(
      screen.getByPlaceholderText(/search title, ticket code, or project/i),
      'webhook'
    );
    expect(screen.getByText('Verify webhook retry payload')).toBeInTheDocument();
    expect(
      screen.queryByText(/Attendance sync delay/i)
    ).not.toBeInTheDocument();
  });
});
