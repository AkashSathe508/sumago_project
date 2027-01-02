import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { resolveCurrentUserProfile } from '../lib/profileProvider';
import { configureApiAuthHandlers } from '../lib/apiClient';
import {
  SIMULATED_DEV_ADMIN_PROFILE,
  SIMULATED_DEV_ADMIN_USER,
  isDevAuthBypassEnabled,
} from '../lib/devAuthBypass';
import { getRoleCapabilities, getRoleLabel } from '../lib/rbac';
import { AUTH_STATUS, AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const devAuthBypass = import.meta.env.DEV && isDevAuthBypassEnabled();
  const queryClient = useQueryClient();

  const [session, setSession] = useState(() =>
    devAuthBypass
      ? { user: SIMULATED_DEV_ADMIN_USER, isSimulatedDevSession: true }
      : null
  );
  const [profile, setProfile] = useState(() =>
    devAuthBypass ? SIMULATED_DEV_ADMIN_PROFILE : null
  );
  const [authStatus, setAuthStatus] = useState(() =>
    devAuthBypass
      ? AUTH_STATUS.AUTHORIZED
      : isSupabaseConfigured
        ? AUTH_STATUS.INITIALIZING
        : AUTH_STATUS.UNAUTHENTICATED
  );
  const [authError, setAuthError] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [isRecoverySession, setIsRecoverySession] = useState(false);

  const requestSeqRef = useRef(0);
  const previousUserIdRef = useRef(null);

  const clearCachedUserState = useCallback(() => {
    queryClient.clear();
  }, [queryClient]);

  const hydrateSessionAndProfile = useCallback(
    async (nextSession) => {
      const seq = ++requestSeqRef.current;
      const nextUserId = nextSession?.user?.id ?? null;

      if (previousUserIdRef.current !== nextUserId) {
        clearCachedUserState();
        previousUserIdRef.current = nextUserId;
      }

      if (!nextSession?.user) {
        setSession(null);
        setProfile(null);
        setProfileError(null);
        setAuthError(null);
        setAuthStatus(AUTH_STATUS.UNAUTHENTICATED);
        return;
      }

      setSession(nextSession);
      setAuthError(null);
      setProfileError(null);
      setAuthStatus(AUTH_STATUS.LOADING_PROFILE);

      const resolution = await resolveCurrentUserProfile(nextSession.user);

      // Ignore stale async completion if another auth transition happened
      if (seq !== requestSeqRef.current) return;

      if (resolution.status === 'resolved' && resolution.profile) {
        setProfile(resolution.profile);
        setProfileError(null);
        setAuthStatus(AUTH_STATUS.AUTHORIZED);
      } else {
        setProfile(null);
        setProfileError({
          reason: resolution.reason,
          message: resolution.message,
        });
        setAuthStatus(AUTH_STATUS.PROFILE_UNAVAILABLE);
      }
    },
    [clearCachedUserState]
  );

  const signOut = useCallback(async () => {
    if (devAuthBypass) {
      clearCachedUserState();
      return;
    }

    requestSeqRef.current += 1;
    setIsRecoverySession(false);
    setSession(null);
    setProfile(null);
    setProfileError(null);
    setAuthError(null);
    setAuthStatus(AUTH_STATUS.UNAUTHENTICATED);
    previousUserIdRef.current = null;
    clearCachedUserState();

    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  }, [clearCachedUserState, devAuthBypass]);

  useEffect(() => {
    if (devAuthBypass) {
      configureApiAuthHandlers({});
      return undefined;
    }
    configureApiAuthHandlers({
      onSessionInvalidated: async () => {
        await signOut();
      },
    });
    return () => {
      configureApiAuthHandlers({});
    };
  }, [signOut, devAuthBypass]);

  useEffect(() => {
    if (devAuthBypass || !isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setAuthError('Unable to restore your authentication session.');
          setAuthStatus(AUTH_STATUS.ERROR);
          return;
        }
        hydrateSessionAndProfile(data?.session ?? null);
      })
      .catch(() => {
        if (!isMounted) return;
        setAuthError('Authentication service initialization failed.');
        setAuthStatus(AUTH_STATUS.ERROR);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true);
      } else if (event === 'SIGNED_OUT') {
        setIsRecoverySession(false);
      }
      hydrateSessionAndProfile(nextSession ?? null);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [hydrateSessionAndProfile, devAuthBypass]);

  const retryProfileResolution = useCallback(async () => {
    if (devAuthBypass || !session?.user) return;
    await hydrateSessionAndProfile(session);
  }, [hydrateSessionAndProfile, session, devAuthBypass]);

  const value = useMemo(() => {
    const isAuthenticated = devAuthBypass || Boolean(session?.access_token);
    const isLoading =
      !devAuthBypass &&
      (authStatus === AUTH_STATUS.INITIALIZING ||
        authStatus === AUTH_STATUS.LOADING_PROFILE);
    const effectiveRole =
      authStatus === AUTH_STATUS.AUTHORIZED ? profile?.role ?? null : null;

    const capabilities = getRoleCapabilities(effectiveRole);

    return {
      authStatus,
      isDevAuthBypass: devAuthBypass,
      isSupabaseConfigured,
      isAuthenticated,
      isAuthorized: authStatus === AUTH_STATUS.AUTHORIZED,
      isLoading,
      isRecoverySession,
      session,
      user: session?.user ?? null,
      profile,
      authError,
      profileError,
      capabilities,
      displayIdentity:
        authStatus === AUTH_STATUS.AUTHORIZED && profile
          ? {
              full_name: profile.full_name || profile.email || 'Platform User',
              designation: profile.department || getRoleLabel(profile.role),
              role: profile.role,
              initials: (profile.full_name || profile.email || 'U')
                .trim()
                .charAt(0)
                .toUpperCase(),
            }
          : {
              full_name: session?.user?.email || 'Account User',
              designation:
                authStatus === AUTH_STATUS.PROFILE_UNAVAILABLE
                  ? 'Profile Unavailable'
                  : 'Authentication Required',
              role: null,
              initials: (session?.user?.email || 'A').charAt(0).toUpperCase(),
            },
      hasRole: (allowedRoles = []) => {
        if (!allowedRoles.length) return true;
        if (!effectiveRole) return false;
        return allowedRoles.includes(effectiveRole);
      },
      retryProfileResolution,
      signOut,
      clearCachedUserState,
    };
  }, [
    devAuthBypass,
    authStatus,
    session,
    profile,
    authError,
    profileError,
    isRecoverySession,
    retryProfileResolution,
    signOut,
    clearCachedUserState,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
