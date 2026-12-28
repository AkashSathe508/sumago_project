import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Supabase client initialized only when frontend anon credentials are provided.
 * Never place SUPABASE_SERVICE_ROLE_KEY in frontend environment variables.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Retrieve the active Supabase JWT access token for Authorization headers.
 * Returns null when Supabase is unconfigured or user is signed out.
 */
export async function getSupabaseAccessToken() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data?.session?.access_token || null;
}

/**
 * Attempt a controlled Supabase session refresh.
 * Returns the new access token or null if refresh fails.
 */
export async function refreshSupabaseAccessToken() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.refreshSession();
  if (error) return null;
  return data?.session?.access_token || null;
}
