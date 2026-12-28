# Module 3 Frontend — Deferred Integration Tracker

This document tracks all authentication, profile, RBAC, and Module 3 backend dependencies as of **Phase 2.1**.

> **Mandatory Login Enforced:** All development preview authentication bypasses, mock identities, and preview links have been removed. Every protected route requires a verified Supabase Auth session and resolved `public.profiles` role.

---

## 1. Supabase Login Integration
- **Implemented Frontend Functionality:** `/login` (`LoginPage.jsx`) using `supabase.auth.signInWithPassword()`, `AuthLayout`, password visibility toggle, client validation, open-redirect sanitization (`sanitizeRedirectPath`), single configuration banner when `.env` is incomplete, and error mapping for invalid credentials, unconfirmed emails, and network errors.
- **Verified Backend Capability:** Express `authenticateUser` (`backend/src/middleware/auth.middleware.js`) verifies Supabase Bearer JWTs via `supabase.auth.getUser(token)`. `GET /api/helpdesk/auth-check` verifies token validity.
- **Remaining Dependency:** `backend/.env` is not present locally, so `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be populated in `frontend/.env` from the Supabase Dashboard.
- **Exact Action Required Later:** Copy the Project URL and public anon/publishable key from Supabase Dashboard -> Project Settings -> API into `frontend/.env`, then verify live login with an authorized `employee`/`manager`/`admin` test account.

## 2. Current-User Profile Retrieval
- **Implemented Frontend Functionality:** Replaceable `resolveCurrentUserProfile()` (`src/lib/profileProvider.js`) supporting Priority 1 (backend `/me` endpoint), Priority 2 (Supabase `public.profiles` query), and Priority 3 (`PROFILE_UNAVAILABLE` blocking screen with Retry and Sign Out). Never reads or trusts `user_metadata.role` and never assigns a default role.
- **Verified Backend Capability:** `attachUserProfile` (`backend/src/middleware/profile.middleware.js`) reads `id, full_name, email, role, department` from `public.profiles` using `pg`. `GET /api/helpdesk/auth-check` returns only `{ id, email }`. No `/api/auth/me` or `/api/profile` route exists.
- **Remaining Dependency:** A verified `GET /api/auth/me` backend endpoint (recommended) **or** confirmed browser RLS access on `public.profiles`.
- **Exact Action Required Later:** Add `GET /api/auth/me` in the shared backend (using `authenticateUser` + `attachUserProfile`), enable `AUTH_INTEGRATION_FLAGS.hasVerifiedBackendProfileEndpoint = true`, and pass the fetcher into `resolveCurrentUserProfile()`.

## 3. Profile RLS Verification
- **Implemented Frontend Functionality:** Priority 2 in `profileProvider.js` handles `42501`/RLS denial explicitly by transitioning `AuthContext` into `AUTH_STATUS.PROFILE_UNAVAILABLE` rather than falling back.
- **Verified Backend Capability:** Base `public.profiles` DDL and RLS policies were created in Supabase outside `backend/migrations/` and cannot be verified from repository code.
- **Remaining Dependency:** Confirmation of Supabase RLS policies on `public.profiles` for `authenticated` role.
- **Exact Action Required Later:** Either verify `SELECT` policy (`auth.uid() = id`) on `public.profiles` in Supabase or switch Priority 1 to `GET /api/auth/me` so the browser never queries `public.profiles` directly.

## 4. Registration & Automatic Profile Creation
- **Implemented Frontend Functionality:** `/register` (`RegisterPage.jsx`) with full name, email, phone, password, confirm password, client validation, and zero role self-selection. Gated behind `AUTH_INTEGRATION_FLAGS.hasVerifiedRegistrationProvisioning`.
- **Verified Backend Capability:** No `/api/auth/register` route exists; no `auth.users` -> `public.profiles` DB trigger exists in `backend/migrations/`.
- **Remaining Dependency:** Verified server-side onboarding endpoint or Supabase DB trigger that creates a safe default `public.profiles` row on signup.
- **Exact Action Required Later:** Implement backend signup/provisioning or verify the Supabase trigger, then set `hasVerifiedRegistrationProvisioning = true` and connect `supabase.auth.signUp()`.

## 5. OTP Email Configuration
- **Implemented Frontend Functionality:** `/verify-otp` (`VerifyOtpPage.jsx`) and reusable 6-digit `OtpInput` (`OtpInput.jsx`) with numeric filtering, paste, arrow navigation, backspace handling, and 60s resend cooldown. Gated behind `AUTH_INTEGRATION_FLAGS.hasVerifiedSixDigitOtpEmailFlow`.
- **Verified Backend Capability:** No Express OTP routes exist; email delivery is handled by Supabase Auth settings.
- **Remaining Dependency:** Verification that Supabase Auth email templates emit 6-digit `{{ .Token }}` codes instead of confirmation links only.
- **Exact Action Required Later:** Confirm Supabase Auth email template format and OTP type (`email` / `signup`), then set `hasVerifiedSixDigitOtpEmailFlow = true`.

## 6. Password Recovery Redirect Configuration
- **Implemented Frontend Functionality:** `/forgot-password` (`ForgotPasswordPage.jsx`) calling `supabase.auth.resetPasswordForEmail()` with `${window.location.origin}/reset-password` and neutral confirmation copy; `/reset-password` (`ResetPasswordPage.jsx`) requiring an active `PASSWORD_RECOVERY` / authenticated session before calling `supabase.auth.updateUser({ password })`.
- **Verified Backend Capability:** Managed by Supabase Auth (`supabase.auth`).
- **Remaining Dependency:** Allowed Redirect URLs in Supabase Dashboard -> Authentication -> URL Configuration.
- **Exact Action Required Later:** Whitelist `http://localhost:5173/reset-password` and the production `/reset-password` URL in Supabase Auth Redirect URLs.

## 7. Profile Editing
- **Implemented Frontend Functionality:** `/profile` (`ProfilePage.jsx`) displays verified read-only `full_name`, `email`, `role`, `department`, supports live password update (`supabase.auth.updateUser`) when live-authenticated, and marks photo, phone, and language editing as `Pending Backend Integration`.
- **Verified Backend Capability:** No `PUT`/`PATCH /api/profile` endpoint exists; `public.profiles` queries only select `id, full_name, email, role, department`.
- **Remaining Dependency:** Backend profile-update API (and schema columns for phone/photo/language if required).
- **Exact Action Required Later:** Wire `ProfilePage` contact/preferences form to verified backend endpoints once implemented.

## 8. User Directory & Module 3 Deferred Endpoints
- **Implemented Frontend Functionality:** Verified Module 3 endpoints mapped in `src/modules/helpdesk/services/helpdeskApi.js` and route placeholders prepared.
- **Verified Backend Capability:** All Phase 1–6 Module 3 APIs exist (`/projects`, `/tickets`, `/tasks`, `/subtasks`, `/kanban`, `/calendar`, `/my-work`, `/notifications`, `/reports`). Missing: `GET /api/helpdesk/users`, `GET /api/helpdesk/tasks?deleted=true`, `GET /api/helpdesk/tasks/timer/active`, `DELETE /api/helpdesk/attachments/:id`, `PATCH/DELETE` time logs, and historical weekday task metrics.
- **Remaining Dependency:** Backend endpoints from Akash for directory/trash/active-timer/attachment-delete, plus live Phase 3 wiring.
- **Exact Action Required Later:** Coordinate with Akash prior to Phase 3 UI implementation on `/helpdesk/tickets`, `/helpdesk/tasks`, `/helpdesk/projects`, and `/helpdesk/my-work`.

## 9. Common Frontend Integration
- **Implemented Frontend Functionality:** Auth routes (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`, `/unauthorized`, `/profile`), `AuthLayout`, `AuthContext`, `ProtectedRoute`, `apiClient`, and role-aware `Sidebar`/`Header` reside outside `modules/helpdesk/` for clean team integration.
- **Verified Backend Capability:** N/A (Frontend shell).
- **Remaining Dependency:** Cross-team merge with `origin/feature/module2-meetings` (`frontend/src/common/*`) and Module 1/4 web teams.
- **Exact Action Required Later:** Unify shared navigation items and role rules when merging team frontend branches.
