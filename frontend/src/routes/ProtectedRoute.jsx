import { Navigate, useLocation } from 'react-router-dom';
import { AUTH_STATUS, useAuth } from '../context/useAuth';
import { LoadingState } from '../common/LoadingState';
import { ErrorState } from '../common/ErrorState';
import { ProfileUnavailableState } from '../common/ProfileUnavailableState';

/**
 * Route-level authentication & RBAC guard.
 *
 * Behaviour by AuthContext state:
 * - initializing / loading_profile -> LoadingState (no flash of protected content)
 * - unauthenticated -> redirect to /login preserving requested path
 * - profile_unavailable -> explicit account-configuration screen (retry / sign out)
 * - error -> ErrorState
 * - unauthorized role -> redirect to /unauthorized
 * - authorized -> render children
 */
export function ProtectedRoute({ allowedRoles = [], children }) {
  const location = useLocation();
  const {
    authStatus,
    user,
    authError,
    profileError,
    hasRole,
    retryProfileResolution,
    signOut,
  } = useAuth();

  if (
    authStatus === AUTH_STATUS.INITIALIZING ||
    authStatus === AUTH_STATUS.LOADING_PROFILE
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-6">
        <div className="w-full max-w-md">
          <LoadingState
            message={
              authStatus === AUTH_STATUS.LOADING_PROFILE
                ? 'Verifying user profile and permissions...'
                : 'Initializing authentication session...'
            }
            rows={3}
          />
        </div>
      </div>
    );
  }

  if (authStatus === AUTH_STATUS.UNAUTHENTICATED) {
    const requestedPath = `${location.pathname}${location.search || ''}`;
    return (
      <Navigate to="/login" state={{ from: requestedPath }} replace />
    );
  }

  if (authStatus === AUTH_STATUS.PROFILE_UNAVAILABLE) {
    return (
      <ProfileUnavailableState
        userEmail={user?.email}
        reason={profileError?.reason}
        message={profileError?.message}
        onRetry={retryProfileResolution}
        onSignOut={signOut}
      />
    );
  }

  if (authStatus === AUTH_STATUS.ERROR) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-6">
        <div className="w-full max-w-md">
          <ErrorState
            title="Authentication Error"
            message={authError || 'Unable to verify your session.'}
            onRetry={signOut}
          />
        </div>
      </div>
    );
  }

  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
