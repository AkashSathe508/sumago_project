import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn(),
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
  getSupabaseAccessToken: vi.fn().mockResolvedValue(null),
  refreshSupabaseAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('../lib/apiClient', () => ({
  API_BASE_URL: 'http://localhost:5000',
  apiGet: mocks.apiGet,
  apiPost: mocks.apiPost,
  apiPatch: mocks.apiPatch,
  apiPut: mocks.apiPut,
  apiDelete: mocks.apiDelete,
  configureApiAuthHandlers: vi.fn(),
}));

import { isDevAuthBypassEnabled } from '../lib/devAuthBypass';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { AppRoutes } from '../routes/AppRoutes';

function renderApp(initialEntries = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <AppRoutes />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Temporary Local Development Authentication Bypass', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('enables bypass ONLY when DEV is true AND VITE_DEV_AUTH_BYPASS === "true"', () => {
    expect(isDevAuthBypassEnabled(true, 'true')).toBe(true);
    expect(isDevAuthBypassEnabled(true, 'false')).toBe(false);
    expect(isDevAuthBypassEnabled(true, '')).toBe(false);
    expect(isDevAuthBypassEnabled(true, undefined)).toBe(false);

    // Must remain strictly disabled in production regardless of env value
    expect(isDevAuthBypassEnabled(false, 'true')).toBe(false);
    expect(isDevAuthBypassEnabled(false, 'false')).toBe(false);
  });

  it('navigates / and /login directly to /helpdesk with simulated admin, indicator, and isolated mock data when enabled in DEV', async () => {
    vi.stubEnv('VITE_DEV_AUTH_BYPASS', 'true');

    renderApp(['/login']);

    expect(
      await screen.findByText('Helpdesk & Task Management', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText('Dev Auth Bypass (Mock Data)')).toBeInTheDocument();
    expect(screen.getByText('Dev Admin (Simulated)')).toBeInTheDocument();
    expect(await screen.findByText('TKT-1024', {}, { timeout: 3000 })).toBeInTheDocument();

    // Must never hit real Express backend or live Supabase session during dev bypass
    expect(mocks.apiGet).not.toHaveBeenCalled();
    expect(mocks.getSession).not.toHaveBeenCalled();
  });

  it('allows access to admin-gated Module 3 routes like /helpdesk/reports during dev bypass', async () => {
    vi.stubEnv('VITE_DEV_AUTH_BYPASS', 'true');

    renderApp(['/helpdesk/reports']);

    expect(
      await screen.findByRole('heading', { name: /reports & excel export/i }, { timeout: 3000 })
    ).toBeInTheDocument();
  });

  it('enforces normal mandatory login when VITE_DEV_AUTH_BYPASS is false', async () => {
    vi.stubEnv('VITE_DEV_AUTH_BYPASS', 'false');

    renderApp(['/helpdesk']);

    expect(
      await screen.findByRole('heading', { name: /welcome back/i }, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.queryByText('Dev Auth Bypass (Mock Data)')).not.toBeInTheDocument();
  });
});
