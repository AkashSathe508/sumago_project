import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldAlert } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../common/Button';
import { useAuth } from '../../context/useAuth';
import { getRoleLabel } from '../../lib/rbac';

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const { profile, user, isAuthenticated, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout
      badge="403 Forbidden"
      title="Access not authorized"
      subtitle="Your account role does not have permission to access this resource."
    >
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3.5 text-xs text-[#8E2F2F] leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#C44B4B]" />
            <div>
              <p className="font-semibold">Insufficient Role Permissions</p>
              <p className="mt-1">
                Module 3 (Helpdesk &amp; Task Management) is restricted to{' '}
                <strong>Admin</strong>, <strong>Manager</strong>, and{' '}
                <strong>Employee</strong> roles, and management reports require{' '}
                <strong>Admin</strong> or <strong>Manager</strong>.
              </p>
            </div>
          </div>
        </div>

        {(profile || user) && (
          <div className="rounded-lg border border-[#E2E5E9] bg-[#F8F9FB] p-3 text-xs space-y-1">
            <p className="text-[#64748B]">
              Signed in as:{' '}
              <span className="font-semibold text-[#17212B]">
                {profile?.email || user?.email}
              </span>
            </p>
            {profile?.role && (
              <p className="text-[#64748B]">
                Current role:{' '}
                <span className="font-semibold text-[#17212B]">
                  {getRoleLabel(profile.role)} ({profile.role})
                </span>
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="secondary"
            onClick={() => navigate('/dashboard')}
            className="flex-1"
          >
            Go to Platform Dashboard
          </Button>
          {isAuthenticated && (
            <Button variant="primary" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </Button>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
