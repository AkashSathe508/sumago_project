import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Info, UserPlus } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../common/Input';
import { PasswordInput } from '../../common/PasswordInput';
import { Button } from '../../common/Button';
import { AUTH_INTEGRATION_FLAGS } from '../../lib/env';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{8,20}$/;

export function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!PHONE_REGEX.test(formData.phone.trim())) {
      errors.phone = 'Enter a valid phone number (8–20 digits)';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatusMessage('');

    if (!validate()) return;

    // Automatic public.profiles provisioning cannot be verified in repo migrations/backend.
    // Do not create orphaned auth users or write directly to public.profiles from the browser.
    if (!AUTH_INTEGRATION_FLAGS.hasVerifiedRegistrationProvisioning) {
      setStatusMessage(
        'Registration validation passed, but live account creation is paused pending verified backend/Supabase public.profiles provisioning. Please contact an administrator or sign in with an existing provisioned account.'
      );
    }
  };

  return (
    <AuthLayout
      badge="Registration"
      title="Create an account"
      subtitle="Register for access to the Unified Work & Learning Platform."
      footer={
        <span>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#3B82B0] hover:text-[#256085]"
          >
            Sign in
          </Link>
        </span>
      }
    >
      <div className="mb-4 rounded-lg border border-[#D4E3EE] bg-[#F3F8FC] p-3 text-xs text-[#203F50] leading-relaxed">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#3B82B0]" />
          <p>
            <strong>Account Provisioning Pending Integration:</strong> Platform
            roles are assigned server-side in <code>public.profiles</code>.
            Self-registration is held until automatic profile provisioning is
            verified.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#F3D79B] bg-[#FDF3D7] p-3 text-xs text-[#7D5710] leading-relaxed"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#A57518]" />
            <p>{statusMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <Input
          id="register-full-name"
          name="fullName"
          type="text"
          label="Full Name"
          placeholder="Enter your full name"
          autoComplete="name"
          value={formData.fullName}
          onChange={handleChange('fullName')}
          error={fieldErrors.fullName}
        />

        <Input
          id="register-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="name@company.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange('email')}
          error={fieldErrors.email}
        />

        <Input
          id="register-phone"
          name="phone"
          type="tel"
          label="Phone Number"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          value={formData.phone}
          onChange={handleChange('phone')}
          error={fieldErrors.phone}
        />

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange('password')}
          error={fieldErrors.password}
        />

        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={fieldErrors.confirmPassword}
        />

        <Button type="submit" variant="primary" size="lg" className="w-full mt-1">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Account</span>
        </Button>
      </form>
    </AuthLayout>
  );
}
