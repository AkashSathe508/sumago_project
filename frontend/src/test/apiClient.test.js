import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSupabaseAccessToken: vi.fn(),
  refreshSupabaseAccessToken: vi.fn(),
}));

vi.mock('../lib/supabaseClient', () => ({
  isSupabaseConfigured: true,
  supabase: null,
  getSupabaseAccessToken: mocks.getSupabaseAccessToken,
  refreshSupabaseAccessToken: mocks.refreshSupabaseAccessToken,
}));

import {
  apiClient,
  apiGet,
  apiPost,
  configureApiAuthHandlers,
} from '../lib/apiClient';

describe('apiClient Security & Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureApiAuthHandlers({});
  });

  it('injects Authorization Bearer token when session token exists', async () => {
    mocks.getSupabaseAccessToken.mockResolvedValue('jwt-token-123');
    const adapterSpy = vi.fn(async (config) => ({
      data: { ok: true, auth: config.headers.Authorization },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));

    const res = await apiGet('/api/helpdesk/auth-check', { adapter: adapterSpy });
    expect(res.auth).toBe('Bearer jwt-token-123');
  });

  it('does not attach mock Authorization header when no token exists', async () => {
    mocks.getSupabaseAccessToken.mockResolvedValue(null);
    const adapterSpy = vi.fn(async (config) => ({
      data: { auth: config.headers.Authorization || null },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));

    const res = await apiGet('/api/health', { adapter: adapterSpy });
    expect(res.auth).toBeNull();
  });

  it('attempts single-flight refresh once on 401 for idempotent GET requests', async () => {
    mocks.getSupabaseAccessToken.mockResolvedValue('expired-token');
    mocks.refreshSupabaseAccessToken.mockResolvedValue('fresh-token');

    let attempts = 0;
    const prevAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async (config) => {
      attempts += 1;
      if (attempts === 1) {
        const err = new Error('Unauthorized');
        err.config = config;
        err.response = { status: 401, data: { success: false, message: 'Expired' } };
        throw err;
      }
      return {
        data: { success: true, tokenUsed: config.headers.Authorization },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    try {
      const res = await apiGet('/api/helpdesk/tickets');
      expect(attempts).toBe(2);
      expect(mocks.refreshSupabaseAccessToken).toHaveBeenCalledTimes(1);
      expect(res.tokenUsed).toBe('Bearer fresh-token');
    } finally {
      apiClient.defaults.adapter = prevAdapter;
    }
  });

  it('never replays non-idempotent POST mutations on 401 and invalidates session', async () => {
    mocks.getSupabaseAccessToken.mockResolvedValue('expired-token');
    const onSessionInvalidated = vi.fn();
    configureApiAuthHandlers({ onSessionInvalidated });

    let attempts = 0;
    const prevAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async (config) => {
      attempts += 1;
      const err = new Error('Unauthorized');
      err.config = config;
      err.response = { status: 401, data: { success: false, message: 'Invalid token' } };
      throw err;
    };

    try {
      await expect(
        apiPost('/api/helpdesk/tickets', { title: 'Test', description: 'Desc' })
      ).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });

      expect(attempts).toBe(1);
      expect(mocks.refreshSupabaseAccessToken).not.toHaveBeenCalled();
      expect(onSessionInvalidated).toHaveBeenCalledTimes(1);
    } finally {
      apiClient.defaults.adapter = prevAdapter;
    }
  });

  it('handles HTTP 403 separately without clearing session', async () => {
    mocks.getSupabaseAccessToken.mockResolvedValue('valid-token');
    const onSessionInvalidated = vi.fn();
    const onForbidden = vi.fn();
    configureApiAuthHandlers({ onSessionInvalidated, onForbidden });

    const prevAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async (config) => {
      const err = new Error('Forbidden');
      err.config = config;
      err.response = {
        status: 403,
        data: { success: false, message: 'Employees cannot access reports' },
      };
      throw err;
    };

    try {
      await expect(apiGet('/api/helpdesk/reports/summary')).rejects.toMatchObject({
        status: 403,
        code: 'FORBIDDEN',
        message: 'Employees cannot access reports',
      });
      expect(onSessionInvalidated).not.toHaveBeenCalled();
      expect(onForbidden).toHaveBeenCalledTimes(1);
    } finally {
      apiClient.defaults.adapter = prevAdapter;
    }
  });
});
