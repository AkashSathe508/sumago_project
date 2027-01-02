import { supabase, isSupabaseConfigured } from './supabaseClient';
import { AUTH_INTEGRATION_FLAGS } from './env';
import { PLATFORM_ROLES } from './rbac';

/**
 * Replaceable current-user profile provider.
 *
 * Resolution priority:
 * 1. Verified authenticated backend profile endpoint (not yet present in backend).
 * 2. Direct Supabase query on public.profiles for the authenticated user's own row
 *    (succeeds only if browser-accessible RLS allows SELECT on own profile).
 * 3. Explicit profile-unavailable state (never fabricates roles or trusts user_metadata).
 */
export async function resolveCurrentUserProfile(user, { backendFetcher = null } = {}) {
  if (!user?.id) {
    return {
      status: 'unavailable',
      profile: null,
      reason: 'MISSING_USER',
      message: 'No authenticated user identifier is available.',
    };
  }

  // Priority 1: Verified backend profile endpoint (placeholder until backend provides GET /api/auth/me)
  if (AUTH_INTEGRATION_FLAGS.hasVerifiedBackendProfileEndpoint && typeof backendFetcher === 'function') {
    const backendProfile = await backendFetcher();
    if (backendProfile && PLATFORM_ROLES.includes(backendProfile.role)) {
      return {
        status: 'resolved',
        source: 'backend_endpoint',
        profile: normalizeProfile(backendProfile),
      };
    }
  }

  // Priority 2: Supabase authenticated query on public.profiles
  if (!isSupabaseConfigured || !supabase) {
    return {
      status: 'unavailable',
      profile: null,
      reason: 'SUPABASE_NOT_CONFIGURED',
      message: 'Supabase authentication is not configured.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, department')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      const isRlsOrPermissionError =
        error.code === '42501' ||
        error.status === 401 ||
        error.status === 403 ||
        /permission|policy|rls/i.test(error.message || '');

      return {
        status: 'unavailable',
        profile: null,
        reason: isRlsOrPermissionError ? 'PROFILE_RLS_BLOCKED' : 'PROFILE_QUERY_ERROR',
        message: isRlsOrPermissionError
          ? 'Profile access is blocked by database policy and no backend /me endpoint is available yet.'
          : 'Unable to retrieve your user profile at this time.',
      };
    }

    if (!data) {
      return {
        status: 'unavailable',
        profile: null,
        reason: 'PROFILE_NOT_FOUND',
        message:
          'Your authentication account exists, but no matching user profile record was found in public.profiles.',
      };
    }

    if (!data.role || !PLATFORM_ROLES.includes(data.role)) {
      return {
        status: 'unavailable',
        profile: null,
        reason: 'INVALID_PROFILE_ROLE',
        message: 'Your profile record does not contain a valid platform role.',
      };
    }

    return {
      status: 'resolved',
      source: 'supabase_profiles',
      profile: normalizeProfile(data),
    };
  } catch {
    return {
      status: 'unavailable',
      profile: null,
      reason: 'PROFILE_UNEXPECTED_ERROR',
      message: 'A network or unexpected error occurred while loading your profile.',
    };
  }
}

function normalizeProfile(row) {
  return {
    id: row.id,
    full_name: row.full_name || '',
    email: row.email || '',
    role: row.role,
    department: row.department || null,
  };
}
