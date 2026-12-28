import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../common/Input';
import { Button } from '../../common/Button';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Enter a valid email address');
      return;
    }
    setEmailError('');

    if (!isSupabaseConfigured || !supabase) {
      setFormError(
        'Supabase authentication is not configured. Password recovery emails cannot be dispatched in offline preview mode.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });

      if (error && /rate limit|too many/i.test(error.message || '')) {
        setFormError('Too many recovery requests. Please wait before trying again.');
        return;
      }

      // Always display a neutral confirmation message so account existence is not leaked
      setSubmitted(true);
    } catch {
      setFormError('Unable to process password recovery right now. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Password Recovery"
      title="Forgot your password?"
      subtitle="Enter your account email and we will send password reset instructions if the email is registered."
      footer={
        <Link
          to="/login"
          className="font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          Return to Sign In
        </Link>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#F3C5C5] bg-[#FBEAEA] p-3 text-xs text-[#8E2F2F]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C44B4B]" />
            <p>{formError}</p>
          </div>
        </div>
      )}

      {submitted ? (
        <div
          role="status"
          className="space-y-4 rounded-lg border border-[#C6E8CD] bg-[#E7F6EA] p-4 text-xs text-[#2B6B38]"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#3D8C4D]" />
            <div>
              <p className="font-semibold">Check your email</p>
              <p className="mt-1 leading-relaxed">
                If an account exists for <strong>{email.trim()}</strong>,
                password recovery instructions have been sent. Open the link in
                that email to continue to <code>/reset-password</code>.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-block font-semibold text-[#203F50] underline"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            id="forgot-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="name@company.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError('');
            }}
            error={emailError}
            disabled={isSubmitting}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSubmitting ? 'Sending instructions...' : 'Send Reset Link'}
            </span>
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
