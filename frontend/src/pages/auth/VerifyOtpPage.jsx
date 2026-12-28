import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Info, KeyRound, RotateCw } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../common/Input';
import { OtpInput } from '../../common/OtpInput';
import { Button } from '../../common/Button';
import { AUTH_INTEGRATION_FLAGS } from '../../lib/env';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyOtpPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [banner, setBanner] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const validate = () => {
    let valid = true;
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Enter a valid email address');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!/^\d{6}$/.test(otp)) {
      setOtpError('Enter the 6-digit verification code');
      valid = false;
    } else {
      setOtpError('');
    }

    return valid;
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setBanner(null);

    if (!validate()) return;

    if (!AUTH_INTEGRATION_FLAGS.hasVerifiedSixDigitOtpEmailFlow) {
      setBanner({
        type: 'info',
        message:
          'OTP verification is deferred until Supabase email templates are confirmed to issue 6-digit numeric codes instead of confirmation links.',
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setBanner({
        type: 'error',
        message: 'Supabase authentication is not configured.',
      });
      return;
    }

    setIsVerifying(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp,
        type: 'email',
      });
      if (error) {
        setBanner({ type: 'error', message: error.message });
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setBanner(null);
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      setEmailError('Enter a valid email address before resending');
      return;
    }
    setEmailError('');

    if (!AUTH_INTEGRATION_FLAGS.hasVerifiedSixDigitOtpEmailFlow) {
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setBanner({
        type: 'info',
        message:
          'Resend cooldown started. Live OTP dispatch awaits Supabase 6-digit email template verification.',
      });
      return;
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      });
      if (error) {
        setBanner({ type: 'error', message: error.message });
        return;
      }
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setBanner({
        type: 'info',
        message: 'A new verification code has been requested.',
      });
    }
  };

  return (
    <AuthLayout
      badge="Verification"
      title="Verify your code"
      subtitle="Enter the 6-digit verification code sent to your email address."
      footer={
        <Link
          to="/login"
          className="font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          Back to Sign In
        </Link>
      }
    >
      <div className="mb-4 rounded-lg border border-[#D4E3EE] bg-[#F3F8FC] p-3 text-xs text-[#203F50] leading-relaxed">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3B82B0]" />
          <p>
            OTP email template delivery is pending verification in Supabase Auth
            settings. See <code>INTEGRATION_TRACKER.md</code> for details.
          </p>
        </div>
      </div>

      {banner && (
        <div
          role="alert"
          className={`mb-4 rounded-lg border p-3 text-xs leading-relaxed ${
            banner.type === 'error'
              ? 'border-[#F3C5C5] bg-[#FBEAEA] text-[#8E2F2F]'
              : 'border-[#F3D79B] bg-[#FDF3D7] text-[#7D5710]'
          }`}
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{banner.message}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleVerify} noValidate className="space-y-4">
        <Input
          id="otp-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError('');
          }}
          error={emailError}
          disabled={isVerifying}
        />

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#17212B]">
            6-Digit Verification Code
          </span>
          <OtpInput
            value={otp}
            onChange={(val) => {
              setOtp(val);
              if (otpError) setOtpError('');
            }}
            disabled={isVerifying}
            error={otpError}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isVerifying}
          className="w-full"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>{isVerifying ? 'Verifying...' : 'Verify Code'}</span>
        </Button>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-[#64748B]">Didn&apos;t receive a code?</span>
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || isVerifying}
            className="inline-flex items-center gap-1 font-semibold text-[#3B82B0] hover:text-[#256085] disabled:text-[#94A3B8] disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
            </span>
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
