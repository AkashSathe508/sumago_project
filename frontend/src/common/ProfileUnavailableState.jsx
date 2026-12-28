import { AlertTriangle, LogOut, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from './Button';

export function ProfileUnavailableState({
  userEmail,
  reason,
  message,
  onRetry,
  onSignOut,
  isRetrying = false,
}) {
  return (
    <AuthLayout
      badge="Account Configuration"
      title="User Profile Unavailable"
      subtitle="Your session is authenticated, but your platform profile could not be verified."
    >
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3.5 text-xs text-[#8E2F2F] leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#C44B4B]" />
            <div>
              <p className="font-semibold">
                {message ||
                  'Access to protected Module 3 resources is blocked until a valid profile record is resolved.'}
              </p>
              {reason && (
                <p className="mt-1 font-mono text-[11px] text-[#A23B3B]">
                  Code: {reason}
                </p>
              )}
            </div>
          </div>
        </div>

        {userEmail && (
          <div className="rounded-lg border border-[#E2E5E9] bg-[#F8F9FB] px-3.5 py-2.5 text-xs">
            <span className="text-[#64748B]">Authenticated account: </span>
            <span className="font-semibold text-[#17212B]">{userEmail}</span>
          </div>
        )}

        <p className="text-xs text-[#64748B] leading-relaxed">
          Module 3 authorization requires a verified row in{' '}
          <code className="rounded bg-[#EEF1F4] px-1 py-0.5 text-[11px] text-[#203F50]">
            public.profiles
          </code>
          . If this persists, contact an administrator to ensure your profile is
          provisioned and accessible.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Button
            variant="primary"
            onClick={onRetry}
            disabled={isRetrying}
            className="flex-1"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRetrying ? 'Checking...' : 'Retry Profile Check'}</span>
          </Button>
          <Button variant="secondary" onClick={onSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
