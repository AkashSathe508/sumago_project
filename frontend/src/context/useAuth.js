import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

export const AUTH_STATUS = Object.freeze({
  INITIALIZING: 'initializing',
  UNAUTHENTICATED: 'unauthenticated',
  LOADING_PROFILE: 'loading_profile',
  AUTHORIZED: 'authorized',
  PROFILE_UNAVAILABLE: 'profile_unavailable',
  ERROR: 'error',
});

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
