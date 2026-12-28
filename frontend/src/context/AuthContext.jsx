import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { AuthContext, DEV_PREVIEW_IDENTITY } from './useAuth';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setSession(data?.session ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      if (!nextSession) {
        setProfile(null);
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo(() => {
    const isAuthenticated = Boolean(session?.access_token);
    const isPreviewMode = !isSupabaseConfigured;
    const effectiveRole =
      profile?.role || (isPreviewMode ? DEV_PREVIEW_IDENTITY.role : null);

    return {
      isSupabaseConfigured,
      isPreviewMode,
      isAuthenticated,
      isLoading,
      session,
      user: session?.user ?? null,
      profile,
      setProfile,
      displayIdentity: profile
        ? {
            isPlaceholder: false,
            full_name: profile.full_name,
            designation: profile.department || profile.role,
            role: profile.role,
            initials: (profile.full_name || 'U').trim().charAt(0).toUpperCase(),
          }
        : isPreviewMode
          ? DEV_PREVIEW_IDENTITY
          : {
              isPlaceholder: true,
              full_name: 'Signed-out User',
              designation: 'Authentication Required',
              role: null,
              initials: '?',
            },
      hasRole: (allowedRoles = []) => {
        if (!allowedRoles.length) return true;
        if (!effectiveRole) return false;
        return allowedRoles.includes(effectiveRole);
      },
      signOut: async () => {
        if (supabase) {
          await supabase.auth.signOut();
        }
        setSession(null);
        setProfile(null);
      },
    };
  }, [session, profile, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
