import axios from 'axios';
import {
  getSupabaseAccessToken,
  refreshSupabaseAccessToken,
} from './supabaseClient';

const DEFAULT_API_BASE_URL = 'http://localhost:5000';
const IDEMPOTENT_METHODS = new Set(['get', 'head', 'options']);

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

export class ApiError extends Error {
  constructor(
    message,
    { status = 500, invalidFields = null, raw = null, code = null } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.invalidFields = invalidFields;
    this.raw = raw;
    this.code = code;
  }
}

let refreshInFlightPromise = null;
let sessionInvalidatedHandler = null;
let forbiddenHandler = null;

export function configureApiAuthHandlers({
  onSessionInvalidated = null,
  onForbidden = null,
} = {}) {
  sessionInvalidatedHandler = onSessionInvalidated;
  forbiddenHandler = onForbidden;
}

async function refreshAccessTokenSingleFlight() {
  if (!refreshInFlightPromise) {
    refreshInFlightPromise = refreshSupabaseAccessToken().finally(() => {
      refreshInFlightPromise = null;
    });
  }
  return refreshInFlightPromise;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  if (!config._skipAuthToken) {
    const token = await getSupabaseAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.headers?.Authorization) {
      delete config.headers.Authorization;
    }
  }

  // Let the browser set multipart/form-data boundaries automatically for FormData
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers['Content-Type'];
    }
  } else if (config.data !== undefined && config.headers && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config || {};
    const status = error?.response?.status ?? 0;
    const method = String(originalRequest.method || 'get').toLowerCase();

    // Controlled 401 handling: never loop, never blindly replay non-idempotent mutations
    if (status === 401 && !originalRequest._authRetried) {
      originalRequest._authRetried = true;

      if (IDEMPOTENT_METHODS.has(method)) {
        const refreshedToken = await refreshAccessTokenSingleFlight();
        if (refreshedToken) {
          originalRequest._skipAuthToken = true;
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${refreshedToken}`;
          return apiClient(originalRequest);
        }
      }

      if (typeof sessionInvalidatedHandler === 'function') {
        await sessionInvalidatedHandler();
      }
    } else if (status === 401 && originalRequest._authRetried) {
      if (typeof sessionInvalidatedHandler === 'function') {
        await sessionInvalidatedHandler();
      }
    }

    let payload = error?.response?.data;

    // Parse JSON error payloads returned inside a blob response (e.g. failed export)
    if (payload instanceof Blob && payload.type?.includes('application/json')) {
      try {
        const text = await payload.text();
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    const message =
      payload?.message ||
      (status === 0
        ? 'Unable to reach the backend server. Check your network or API URL.'
        : error?.message || 'An unexpected error occurred');

    const invalidFields = Array.isArray(payload?.invalidFields)
      ? payload.invalidFields
      : null;

    const apiError = new ApiError(message, {
      status,
      invalidFields,
      raw: payload || error,
      code: status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : null,
    });

    if (status === 403 && typeof forbiddenHandler === 'function') {
      forbiddenHandler(apiError);
    }

    return Promise.reject(apiError);
  }
);

export async function apiGet(url, config = {}) {
  const response = await apiClient.get(url, config);
  return response.data;
}

export async function apiPost(url, data, config = {}) {
  const response = await apiClient.post(url, data, config);
  return response.data;
}

export async function apiPatch(url, data, config = {}) {
  const response = await apiClient.patch(url, data, config);
  return response.data;
}

export async function apiPut(url, data, config = {}) {
  const response = await apiClient.put(url, data, config);
  return response.data;
}

export async function apiDelete(url, config = {}) {
  const response = await apiClient.delete(url, config);
  return response.data;
}

/**
 * Upload multipart/form-data (e.g. attachments with field name "file").
 */
export async function apiUpload(url, formData, config = {}) {
  const response = await apiClient.post(url, formData, config);
  return response.data;
}

/**
 * Download binary files (e.g. .xlsx reports, .ics calendar feeds) with auth headers.
 */
export async function apiDownload(url, fallbackFilename = 'download', config = {}) {
  const response = await apiClient.get(url, {
    ...config,
    responseType: 'blob',
  });

  const disposition = response.headers?.['content-disposition'] || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || fallbackFilename;

  const blobUrl = URL.createObjectURL(response.data);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);

  return { filename, size: response.data.size };
}

/**
 * Token-compatibility check against Express middleware (`authenticateUser`).
 * Returns { id, email } only; does NOT prove public.profiles or Module 3 role authorization.
 */
export async function verifyBackendAuthCheck() {
  return apiGet('/api/helpdesk/auth-check');
}
