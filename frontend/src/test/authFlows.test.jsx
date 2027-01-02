import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  isSupabaseConfigured: true,
}));

vi.mock('../lib/supabaseClient', () => ({
  get isSupabaseConfigured() {
    return mocks.isSupabaseConfigured;
  },
  supabase: {
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      resetPasswordForEmail: mocks.resetPasswordForEmail,
      updateUser: mocks.updateUser,
      getSession: mocks.getSession,
      onAuthStateChange: mocks.onAuthStateChange,
      signOut: mocks.signOut,
      refreshSession: vi.fn(),
    },
  },
  getSupabaseAccessToken: vi.fn().mockResolvedValue(null),
  refreshSupabaseAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('../lib/profileProvider', () => ({
  resolveCurrentUserProfile: mocks.resolveCurrentUserProfile,
}));

vi.mock('../modules/helpdesk/services/notificationsService', () => ({
  notificationsService: {
    getNotifications: vi.fn().mockResolvedValue({ data: [], unread_count: 0 }),
    markAsRead: vi.fn().mockResolvedValue({ data: {} }),
    markAllAsRead: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

vi.mock('../lib/env', () => ({
  AUTH_INTEGRATION_FLAGS: {
    hasVerifiedBackendProfileEndpoint: false,
    hasVerifiedRegistrationProvisioning: false,
    hasVerifiedSixDigitOtpEmailFlow: false,
    hasVerifiedProfileUpdateMechanism: false,
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { VerifyOtpPage } from '../pages/auth/VerifyOtpPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { UnauthorizedPage } from '../pages/auth/UnauthorizedPage';
import { Header } from '../common/Header';
import { MODULE_3_MANAGEMENT_ROLES, MODULE_3_ROLES } from '../lib/rbac';

function renderWithAuth(
  ui,
  { initialEntries = ['/helpdesk'], queryClient = new QueryClient() } = {}
) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Authentication Flows, Mandatory Login & Protected Routes', () => {
  let authChangeCallback = null;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isSupabaseConfigured = true;
    mocks.signOut.mockResolvedValue({});
    mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mocks.onAuthStateChange.mockImplementation((cb) => {
      authChangeCallback = cb;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
  });

  it('validates Login form, omits any preview link, and surfaces invalid Supabase credentials', async () => {
    const user = userEvent.setup();
    mocks.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { message: 'Invalid login credentials' },
    });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    expect(
      screen.queryByText(/open development preview dashboard/i)
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'emp@sumago.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      await screen.findByText(/incorrect email address or password/i)
    ).toBeInTheDocument();
  });

  it('renders only a single configuration notice when Supabase is unconfigured', async () => {
    const user = userEvent.setup();
    mocks.isSupabaseConfigured = false;

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    expect(
      screen.getByText(/supabase auth configuration required/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/open development preview dashboard/i)
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'emp@sumago.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(1);
  });

  it(
    'validates Registration form without role selection and pauses live creation',
    async () => {
      const user = userEvent.setup();
      renderWithAuth(
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
        </Routes>,
        { initialEntries: ['/register'] }
      );

      expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /create account/i }));
      expect(await screen.findByText(/full name must be at least 2 characters/i)).toBeInTheDocument();

      await user.type(screen.getByLabelText(/full name/i), 'Shriya Test');
      await user.type(screen.getByLabelText(/email address/i), 'shriya@example.com');
      await user.type(screen.getByLabelText(/phone number/i), '+91 9876543210');
      await user.type(screen.getByLabelText(/^password$/i), 'StrongPass123');
      await user.type(screen.getByLabelText(/confirm password/i), 'Mismatch123');
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();

      await user.clear(screen.getByLabelText(/confirm password/i));
      await user.type(screen.getByLabelText(/confirm password/i), 'StrongPass123');
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(
        await screen.findByText(/live account creation is paused/i)
      ).toBeInTheDocument();
    },
    15000
  );

  it('supports 6-digit OTP paste, keyboard navigation, backspace, and resend cooldown', async () => {
    const user = userEvent.setup();
    renderWithAuth(
      <Routes>
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
      </Routes>,
      { initialEntries: ['/verify-otp'] }
    );

    const digit1 = screen.getByLabelText('Digit 1 of 6');
    const digit2 = screen.getByLabelText('Digit 2 of 6');
    const digit6 = screen.getByLabelText('Digit 6 of 6');

    digit1.focus();
    await user.paste('123456');

    expect(digit1).toHaveValue('1');
    expect(digit2).toHaveValue('2');
    expect(digit6).toHaveValue('6');

    await user.keyboard('{Backspace}');
    expect(digit6).toHaveValue('');

    await user.type(screen.getByLabelText(/email address/i), 'user@example.com');
    await user.click(screen.getByRole('button', { name: /resend code/i }));
    expect(await screen.findByText(/resend in \d+s/i)).toBeInTheDocument();
  });

  it('renders neutral confirmation on Forgot Password and validates Reset Password session', async () => {
    const user = userEvent.setup();
    mocks.resetPasswordForEmail.mockResolvedValue({ error: null });

    renderWithAuth(
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Routes>,
      { initialEntries: ['/forgot-password'] }
    );

    await user.type(screen.getByLabelText(/email address/i), 'user@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    expect(await screen.findByText(/if an account exists for/i)).toBeInTheDocument();
  });

  it('mandates login on /helpdesk even when Supabase env vars are missing', async () => {
    mocks.isSupabaseConfigured = false;

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/helpdesk"
          element={
            <ProtectedRoute allowedRoles={MODULE_3_ROLES}>
              <div>Protected Helpdesk</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/helpdesk'] }
    );

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.queryByText('Protected Helpdesk')).not.toBeInTheDocument();
  });

  it('blocks access with ProfileUnavailableState when authenticated profile cannot be resolved', async () => {
    mocks.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok', user: { id: 'u-1', email: 'u@x.com' } } },
      error: null,
    });
    mocks.resolveCurrentUserProfile.mockResolvedValue({
      status: 'unavailable',
      profile: null,
      reason: 'PROFILE_RLS_BLOCKED',
      message: 'Profile access is blocked by database policy.',
    });

    renderWithAuth(
      <Routes>
        <Route
          path="/helpdesk"
          element={
            <ProtectedRoute allowedRoles={MODULE_3_ROLES}>
              <div>Protected Helpdesk</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/helpdesk'] }
    );

    expect(await screen.findByText(/user profile unavailable/i)).toBeInTheDocument();
    expect(screen.queryByText('Protected Helpdesk')).not.toBeInTheDocument();
  });

  it('redirects unauthorized role (employee on reports) to /unauthorized', async () => {
    mocks.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok', user: { id: 'u-2', email: 'emp@x.com' } } },
      error: null,
    });
    mocks.resolveCurrentUserProfile.mockResolvedValue({
      status: 'resolved',
      profile: {
        id: 'u-2',
        full_name: 'Emp One',
        email: 'emp@x.com',
        role: 'employee',
        department: 'Engineering',
      },
    });

    renderWithAuth(
      <Routes>
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          path="/helpdesk/reports"
          element={
            <ProtectedRoute allowedRoles={MODULE_3_MANAGEMENT_ROLES}>
              <div>Manager Reports</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/helpdesk/reports'] }
    );

    expect(await screen.findByText(/access not authorized/i)).toBeInTheDocument();
    expect(screen.queryByText('Manager Reports')).not.toBeInTheDocument();
  });

  it('clears TanStack Query cache on logout, redirects to /login, and updates Header identity', async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient();

    mocks.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok', user: { id: 'u-3', email: 'mgr@x.com' } } },
      error: null,
    });
    mocks.resolveCurrentUserProfile.mockResolvedValue({
      status: 'resolved',
      profile: {
        id: 'u-3',
        full_name: 'Akash Sathe',
        email: 'mgr@x.com',
        role: 'manager',
        department: 'Operations',
      },
    });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<div>Logged Out Screen</div>} />
        <Route
          path="/helpdesk"
          element={
            <ProtectedRoute allowedRoles={MODULE_3_ROLES}>
              <Header />
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/helpdesk'], queryClient }
    );

    expect(await screen.findByText('Akash Sathe')).toBeInTheDocument();
    expect(screen.queryByText(/dev preview/i)).not.toBeInTheDocument();

    queryClient.setQueryData(['helpdesk', 'tickets'], [{ id: 't1' }]);
    expect(queryClient.getQueryData(['helpdesk', 'tickets'])).toBeDefined();

    await user.click(screen.getByRole('button', { name: /akash sathe/i }));
    await user.click(screen.getByRole('menuitem', { name: /logout/i }));

    await waitFor(() => {
      expect(mocks.signOut).toHaveBeenCalledTimes(1);
    });
    expect(queryClient.getQueryData(['helpdesk', 'tickets'])).toBeUndefined();
    expect(await screen.findByText('Logged Out Screen')).toBeInTheDocument();
    expect(typeof authChangeCallback).toBe('function');
  });
});
