import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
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

import { AuthProvider } from '../context/AuthContext';
import { PlatformShellLayout } from '../layouts/PlatformShellLayout';
import { HelpdeskDashboardPage } from '../modules/helpdesk/pages/HelpdeskDashboardPage';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { MODULE_3_ROLES } from '../lib/rbac';

describe('Module 3 Dashboard Preservation (Authenticated User)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          access_token: 'valid-token',
          user: { id: 'mgr-1', email: 'manager@example.com' },
        },
      },
      error: null,
    });
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.resolveCurrentUserProfile.mockResolvedValue({
      status: 'resolved',
      profile: {
        id: 'mgr-1',
        full_name: 'Test Manager',
        email: 'manager@example.com',
        role: 'manager',
        department: 'Operations',
      },
    });
  });

  it('preserves KPI cards, charts, sidebar, and Recent Tickets / My Tasks tabs without any Dev Preview badge', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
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
        </AuthProvider>
      </QueryClientProvider>
    );

    expect(
      await screen.findByText('Helpdesk & Task Management')
    ).toBeInTheDocument();
    expect(screen.getByText('Test Manager')).toBeInTheDocument();
    expect(screen.queryByText(/dev preview/i)).not.toBeInTheDocument();
    expect(screen.getByText('156')).toBeInTheDocument();
    expect(screen.getByTestId('mock-doughnut-chart')).toBeInTheDocument();
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
    expect(screen.getByText('TKT-1024')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'My Tasks' }));
    expect(
      screen.getByText('Verify mobile auth callback logs')
    ).toBeInTheDocument();
  });
});
