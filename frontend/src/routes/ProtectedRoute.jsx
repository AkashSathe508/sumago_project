import { useAuth } from '../context/useAuth';
import { ErrorState } from '../common/ErrorState';
import { LoadingState } from '../common/LoadingState';

/**
 * Route-level authorization guard prepared for Supabase Auth + public.profiles roles.
 * In Phase 1 preview mode (when Supabase env vars are absent), renders routes cleanly
 * using DEV_PREVIEW_IDENTITY without calling protected backend APIs.
 */
export function ProtectedRoute({ allowedRoles = [], children }) {
  const { isLoading, isPreviewMode, isAuthenticated, hasRole } = useAuth();

  if (isLoading) {
    return <LoadingState message="Checking session..." />;
  }

  if (!isPreviewMode && !isAuthenticated) {
    return (
      <ErrorState
        title="Authentication Required"
        message="Sign in with your platform account once Supabase Auth is configured in frontend/.env."
      />
    );
  }

  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    return (
      <ErrorState
        title="Access Denied (403)"
        message="Your current role does not have permission to view this Module 3 resource."
      />
    );
  }

  return children;
}
