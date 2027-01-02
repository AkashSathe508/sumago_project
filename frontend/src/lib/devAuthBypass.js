/**
 * Temporary Local Development Authentication Bypass helper.
 *
 * Strictly enabled ONLY when BOTH:
 * - import.meta.env.DEV === true
 * - VITE_DEV_AUTH_BYPASS === 'true'
 *
 * In production builds Vite statically replaces import.meta.env.DEV with false,
 * preventing this bypass from ever activating regardless of environment vars.
 */
export function isDevAuthBypassEnabled(
  isDev = import.meta.env.DEV,
  bypassFlag = import.meta.env.VITE_DEV_AUTH_BYPASS
) {
  return isDev === true && bypassFlag === 'true';
}

export const SIMULATED_DEV_ADMIN_USER = Object.freeze({
  id: '00000000-0000-4000-8000-000000000001',
  email: 'dev-admin@local.invalid',
  isSimulatedDevIdentity: true,
});

export const SIMULATED_DEV_ADMIN_PROFILE = Object.freeze({
  id: SIMULATED_DEV_ADMIN_USER.id,
  full_name: 'Dev Admin (Simulated)',
  email: SIMULATED_DEV_ADMIN_USER.email,
  role: 'admin',
  department: 'Dev Bypass Mode',
  isSimulatedDevIdentity: true,
});
