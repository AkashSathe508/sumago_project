/**
 * Provisioning verification flags — intentionally false until verified
 * against live Supabase triggers / backend onboarding endpoints.
 */
export const AUTH_INTEGRATION_FLAGS = Object.freeze({
  hasVerifiedBackendProfileEndpoint: false,
  hasVerifiedRegistrationProvisioning: false,
  hasVerifiedSixDigitOtpEmailFlow: false,
  hasVerifiedProfileUpdateMechanism: false,
});
