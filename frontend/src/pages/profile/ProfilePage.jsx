import { useState } from 'react';
import { Camera, Globe, LockKeyhole, Phone, Shield } from 'lucide-react';
import { Avatar } from '../../common/Avatar';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { PasswordInput } from '../../common/PasswordInput';
import { Select } from '../../common/Select';
import { useAuth } from '../../context/useAuth';
import { getRoleLabel } from '../../lib/rbac';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

export function ProfilePage() {
  const { profile, displayIdentity, isAuthenticated, isDevAuthBypass } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const effectiveName = profile?.full_name || displayIdentity.full_name;
  const effectiveEmail = profile?.email || '—';
  const effectiveRole = profile?.role || '—';
  const effectiveDepartment = profile?.department || 'Not specified';

  const handlePasswordUpdate = async (event) => {
    event.preventDefault();
    setPasswordFeedback(null);

    const errors = {};
    if (!newPassword) {
      errors.newPassword = 'New password is required';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters';
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (isDevAuthBypass || !isSupabaseConfigured || !supabase || !isAuthenticated) {
      setPasswordFeedback({
        type: 'error',
        message: isDevAuthBypass
          ? 'Password updates are disabled while temporary dev auth bypass is active.'
          : 'Live Supabase authentication is required to change your password.',
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordFeedback({ type: 'error', message: error.message });
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        type: 'success',
        message: 'Password updated successfully.',
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Profile Overview Card */}
      <section className="rounded-[12px] border border-[#E2E5E9] bg-white p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EEF1F4] pb-5">
          <div className="flex items-center gap-4">
            <Avatar
              name={effectiveName}
              initials={displayIdentity.initials}
              size="lg"
              className="h-14 w-14 text-base"
            />
            <div>
              <h2 className="text-lg font-bold text-[#17212B]">
                {effectiveName}
              </h2>
              <p className="text-xs text-[#64748B]">{effectiveEmail}</p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#3477A3]">
                <Shield className="h-3 w-3" aria-hidden="true" />
                {getRoleLabel(effectiveRole)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" disabled>
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Photo Upload (Pending Integration)</span>
            </Button>
          </div>
        </div>

        {/* Verified Profile Fields */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="profile-full-name"
            label="Full Name"
            value={effectiveName}
            readOnly
            hint="Managed via public.profiles"
          />
          <Input
            id="profile-email"
            label="Email Address"
            value={effectiveEmail}
            readOnly
            hint="Managed via Supabase Auth"
          />
          <Input
            id="profile-role"
            label="Assigned Role"
            value={`${getRoleLabel(effectiveRole)} (${effectiveRole})`}
            readOnly
            hint="Read-only — enforced by backend RBAC"
          />
          <Input
            id="profile-department"
            label="Department"
            value={effectiveDepartment}
            readOnly
          />
        </div>
      </section>

      {/* Contact & Preferences (Pending Backend Integration) + Password Management */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#17212B]">
              Contact &amp; Preferences
            </h3>
            <span className="rounded-full bg-[#FDF3D7] px-2.5 py-0.5 text-[11px] font-semibold text-[#A57518]">
              Pending Backend Integration
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Profile editing awaits a verified backend profile-update endpoint or
            authorized RLS policy.
          </p>

          <div className="mt-4 space-y-3.5">
            <div className="relative">
              <Input
                id="profile-phone"
                label="Phone Number"
                placeholder="Not available — pending integration"
                disabled
              />
              <Phone
                className="pointer-events-none absolute right-3 top-8 h-4 w-4 text-[#94A3B8]"
                aria-hidden="true"
              />
            </div>

            <div className="relative">
              <Select
                id="profile-language"
                label="Language Preference"
                disabled
                defaultValue="en"
                options={[
                  { value: 'en', label: 'English (Default)' },
                  { value: 'mr', label: 'Marathi (Planned)' },
                ]}
              />
              <Globe
                className="pointer-events-none absolute right-8 top-8 h-4 w-4 text-[#94A3B8]"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#17212B]">
              Password Management
            </h3>
            {!isAuthenticated && (
              <span className="rounded-full bg-[#E6EAF0] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                Requires Live Session
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Update your Supabase authentication password.
          </p>

          {passwordFeedback && (
            <div
              role="status"
              className={`mt-3 rounded-lg border p-2.5 text-xs ${
                passwordFeedback.type === 'success'
                  ? 'border-[#C6E8CD] bg-[#E7F6EA] text-[#2B6B38]'
                  : 'border-[#F3C5C5] bg-[#FBEAEA] text-[#8E2F2F]'
              }`}
            >
              {passwordFeedback.message}
            </div>
          )}

          <form
            onSubmit={handlePasswordUpdate}
            noValidate
            className="mt-4 space-y-3.5"
          >
            <PasswordInput
              id="profile-new-password"
              label="New Password"
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={passwordErrors.newPassword}
              disabled={!isAuthenticated || isUpdatingPassword}
            />
            <PasswordInput
              id="profile-confirm-password"
              label="Confirm New Password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={passwordErrors.confirmPassword}
              disabled={!isAuthenticated || isUpdatingPassword}
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!isAuthenticated || isUpdatingPassword}
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              <span>
                {isUpdatingPassword ? 'Updating...' : 'Update Password'}
              </span>
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
