import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Info, LogIn } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../common/Input';
import { PasswordInput } from '../../common/PasswordInput';
import { Button } from '../../common/Button';
import { supabase } from '../../lib/supabaseClient';
import { sanitizeRedirectPath } from '../../lib/rbac';
import { AUTH_STATUS, useAuth } from '../../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapLoginError(error) {
  const rawMessage = String(error?.message || '').toLowerCase();

  if (rawMessage.includes('invalid login credentials')) {
    return {
      message:
        'Incorrect email address or password. Please check your credentials and try again.',
      unconfirmedEmail: false,
    };
  }
  if (rawMessage.includes('email not confirmed')) {
    return {
      message:
        'Your email address is not confirmed yet. Check your inbox or verify your OTP code.',
      unconfirmedEmail: true,
    };
  }
  if (rawMessage.includes('fetch') || rawMessage.includes('network')) {
    return {
      message:
        'Unable to reach the authentication service. Check your internet connection and retry.',
      unconfirmedEmail: false,
    };
  }
  if (rawMessage.includes('rate limit') || rawMessage.includes('too many')) {
    return {
      message:
        'Too many sign-in attempts. Please wait a moment before trying again.',
      unconfirmedEmail: false,
    };
  }
  return {
    message: error?.message || 'Unable to sign in. Please try again.',
    unconfirmedEmail: false,
  };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authStatus, isSupabaseConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showOtpHint, setShowOtpHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTarget = sanitizeRedirectPath(location.state?.from, '/helpdesk');

  useEffect(() => {
    if (
      authStatus === AUTH_STATUS.AUTHORIZED ||
      authStatus === AUTH_STATUS.PROFILE_UNAVAILABLE
    ) {
      navigate(redirectTarget, { replace: true });
    }
  }, [authStatus, navigate, redirectTarget]);

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setShowOtpHint(false);

    if (!validate()) return;

    // Single configuration banner is already displayed above when Supabase is unconfigured.
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const mapped = mapLoginError(error);
        setFormError(mapped.message);
        setShowOtpHint(mapped.unconfirmedEmail);
        return;
      }

      if (!data?.session) {
        setFormError('No active session was returned. Please try again.');
      }
    } catch (error) {
      const mapped = mapLoginError(error);
      setFormError(mapped.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Sign In"
      title="Welcome back"
      subtitle="Sign in with your Unified Work & Learning Platform account."
      footer={
        <span>
          Need an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#3B82B0] hover:text-[#256085]"
          >
            Create an account
          </Link>
        </span>
      }
    >
      {!isSupabaseConfigured && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#D4E3EE] bg-[#F3F8FC] p-3 text-xs text-[#203F50] leading-relaxed"
        >
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3B82B0]" />
            <div>
              <p className="font-semibold">Supabase Auth Configuration Required</p>
              <p className="mt-0.5 text-[#475569]">
                Set <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> in <code>frontend/.env</code>{' '}
                to enable live sign-in.
              </p>
            </div>
          </div>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C44B4B]" />
            <div>
              <p className="font-medium">{formError}</p>
              {showOtpHint && (
                <Link
                  to="/verify-otp"
                  state={{ email: email.trim() }}
                  className="mt-1.5 inline-block font-semibold text-[#2B6789] underline"
                >
                  Go to OTP Verification
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="name@company.com"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: '' }));
            }
          }}
          error={fieldErrors.email}
          disabled={isSubmitting}
        />

        <div>
          <PasswordInput
            id="login-password"
            name="password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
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
          <div className="mt-1.5 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#3B82B0] hover:text-[#256085]"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
        </Button>
      </form>
    </AuthLayout>
  );
}
