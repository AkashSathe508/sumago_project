import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_NOTIFICATIONS,
  FIXTURE_TASKS,
  FIXTURE_TICKETS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  listTickets: vi.fn(),
  listTasks: vi.fn(),
  getNotifications: vi.fn(),
}));

vi.mock('react-chartjs-2', () => ({
  Doughnut: () => <div data-testid="mock-doughnut-chart" />,
  Bar: () => <div data-testid="mock-bar-chart" />,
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
  },
}));

vi.mock('../modules/helpdesk/services/tasksService', () => ({
  tasksService: {
    listTasks: mocks.listTasks,
  },
  subtasksService: {},
}));

vi.mock('../modules/helpdesk/services/notificationsService', () => ({
  notificationsService: {
    getNotifications: mocks.getNotifications,
    markAsRead: vi.fn().mockResolvedValue({ data: {} }),
    markAllAsRead: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { PlatformShellLayout } from '../layouts/PlatformShellLayout';
import { HelpdeskDashboardPage } from '../modules/helpdesk/pages/HelpdeskDashboardPage';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { MODULE_3_ROLES } from '../lib/rbac';

function renderDashboard(
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/helpdesk']}>
            <Routes>
              <Route
                path="/helpdesk"
                element={
                  <ProtectedRoute allowedRoles={MODULE_3_ROLES}>
                    <PlatformShellLayout showHelpdeskSubnav={false}>
                      <HelpdeskDashboardPage />
                    </PlatformShellLayout>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Module 3 Dynamic Dashboard (Authenticated User)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          access_token: 'valid-token',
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
    mocks.listTickets.mockResolvedValue({ data: FIXTURE_TICKETS });
    mocks.listTasks.mockResolvedValue({ data: FIXTURE_TASKS });
    mocks.getNotifications.mockResolvedValue({
      data: FIXTURE_NOTIFICATIONS,
      unread_count: 1,
    });
  });

  it('renders live KPI counts, doughnut chart, unavailable Task Overview state, and tabs without Dev Preview', async () => {
    const user = userEvent.setup();
    renderDashboard();

    expect(
      await screen.findByText('Helpdesk & Task Management', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(TEST_PROFILES.employee.full_name)).toBeInTheDocument();
    expect(screen.queryByText(/dev preview/i)).not.toBeInTheDocument();

    // 4 tickets total: 1 open, 2 in-progress bucket (in_progress + pending), 1 resolved
    expect(
      await screen.findByText('TKT-1024', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByTestId('mock-doughnut-chart')).toBeInTheDocument();
    expect(screen.getByText(/in_progress: 1, pending: 1/i)).toBeInTheDocument();

    // Historical chart trend must clearly report unavailability rather than fabricating bars
    expect(
      screen.getByText(/historical task overview unavailable/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('mock-bar-chart')).not.toBeInTheDocument();

    // Switch to My Tasks tab (1 task assigned to TEST_PROFILES.employee)
    await user.click(screen.getByRole('tab', { name: 'My Tasks' }));
    expect(
      screen.getByText('Implement ticket SLA countdown badge')
    ).toBeInTheDocument();
  });

  it('renders explicit empty states when tickets and tasks are empty', async () => {
    mocks.listTickets.mockResolvedValue({ data: [] });
    mocks.listTasks.mockResolvedValue({ data: [] });

    renderDashboard();

    expect(
      await screen.findByText(/no authorized tickets found/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/historical task overview unavailable/i)
    ).toBeInTheDocument();
  });

  it('renders error state and retries when API loading fails', async () => {
    const user = userEvent.setup();
    mocks.listTickets.mockRejectedValueOnce(new Error('Network unavailable'));

    renderDashboard();

    expect(
      await screen.findByText(/unable to load helpdesk overview/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/network unavailable/i)).toBeInTheDocument();

    mocks.listTickets.mockResolvedValueOnce({ data: FIXTURE_TICKETS });
    await user.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(screen.getByText('TKT-1024')).toBeInTheDocument();
    });
  });
});
