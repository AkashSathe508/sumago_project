import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LockKeyhole } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { PasswordInput } from '../../common/PasswordInput';
import { Button } from '../../common/Button';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/useAuth';

export function ResetPasswordPage() {
  const { isAuthenticated, isRecoverySession, isLoading } = useAuth();
  const hasValidSession = isAuthenticated || isRecoverySession;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!password) {
      errors.password = 'New password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!validate()) return;

    if (!isSupabaseConfigured || !supabase || !hasValidSession) {
      setFormError(
        'A valid Supabase password recovery session is required before updating your password.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFormError(error.message || 'Unable to update password.');
        return;
      }
      setIsSuccess(true);
    } catch {
      setFormError('Unable to update password right now. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Reset Password"
      title="Set a new password"
      subtitle="Choose a strong password for your platform account."
      footer={
        <Link
          to="/login"
          className="font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          Return to Sign In
        </Link>
      }
    >
      {isLoading ? (
        <p className="text-sm text-[#64748B]">Validating recovery session...</p>
      ) : isSuccess ? (
        <div
          role="status"
          className="space-y-4 rounded-lg border border-[#C6E8CD] bg-[#E7F6EA] p-4 text-xs text-[#2B6B38]"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#3D8C4D]" />
            <div>
              <p className="font-semibold">Password updated</p>
              <p className="mt-1">
                Your password has been updated. You can now continue to the
                platform or sign in again.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-block font-semibold text-[#203F50] underline"
          >
            Continue to Sign In
          </Link>
        </div>
      ) : !hasValidSession ? (
        <div
          role="alert"
          className="space-y-3 rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-4 text-xs text-[#8E2F2F] leading-relaxed"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C44B4B]" />
            <div>
              <p className="font-semibold">Recovery session required</p>
              <p className="mt-1">
                Open the password reset link sent to your email, or request a
                new recovery link from the Forgot Password page.
              </p>
            </div>
          </div>
          <Link
            to="/forgot-password"
            className="inline-block font-semibold text-[#203F50] underline"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
            >
              {formError}
            </div>
          )}

          <PasswordInput
            id="reset-password"
            name="password"
            label="New Password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: '' }));
              }
            }}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />

          <PasswordInput
            id="reset-confirm-password"
            name="confirmPassword"
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }
            }}
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Updating...' : 'Update Password'}</span>
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
