import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/**
 * Explicitly labelled development-only UI placeholder identity used exclusively
 * during Phase 1 preview when Supabase Auth is not yet configured.
 * This never authenticates API calls or bypasses backend authorization.
 */
export const DEV_PREVIEW_IDENTITY = Object.freeze({
  isPlaceholder: true,
  full_name: 'User Name',
  designation: 'Designation',
  role: 'manager',
  initials: 'U',
});

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
