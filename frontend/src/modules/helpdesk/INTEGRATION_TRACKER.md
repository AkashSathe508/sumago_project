# Module 3 Frontend — Deferred Integration Tracker

This document tracks all authentication, profile, RBAC, shell, and Module 3 backend dependencies as of **Phase 3 (Complete Core Frontend)**.

> **Mandatory Login in Production / Normal Mode (With Temporary Local Dev Bypass Option):** In normal mode and all production builds, every protected route requires a verified Supabase Auth session and resolved `public.profiles` role. For Phases 3–4 local UI walkthroughs only, a tightly scoped `VITE_DEV_AUTH_BYPASS=true` toggle (active **only** when `import.meta.env.DEV === true`) allows opening `localhost:5173` directly as a simulated frontend `admin` backed by isolated in-memory mock services (`devMockStore.js`), without sending fake credentials or simulated identities to the Express backend. This temporary bypass is completely compiled out of production builds and must be disabled/removed in **Phase 5** when live Supabase verification runs.

---

## 0. Temporary Local Development Authentication Bypass (Remove in Phase 5)
- **Affected Feature:** Local browser UI verification across `/helpdesk/*` routes without live Supabase credentials.
- **Existing Frontend Implementation:** `src/lib/devAuthBypass.js` (`isDevAuthBypassEnabled`), `AuthContext.jsx`, `Header.jsx` (`Dev Auth Bypass (Mock Data)` badge + `Dev Admin (Simulated)` identity), `AppRoutes.jsx` (redirects `/login` and auth pages to `/helpdesk` when active), and dynamic dev-only routing in `ticketsService.js`, `projectsService.js`, `tasksService.js`, `myWorkService.js`, and `notificationsService.js` to `devMockStore.js`.
- **Verified Backend Support:** N/A — frontend local development isolation only; Express backend still enforces Supabase Bearer JWT + `public.profiles` role on every request.
- **Exact Missing Requirement:** Live Supabase URL/anon key and provisioned test accounts in `frontend/.env`.
- **Temporary UI Behaviour:** Enabled in local `frontend/.env` (`VITE_DEV_AUTH_BYPASS=true`) while `vite.config.js` defaults `VITE_DEV_AUTH_BYPASS=false` in Vitest and `vite build` compiles `import.meta.env.DEV` to `false`.
- **Required Final Integration Action (Phase 5):** Remove `VITE_DEV_AUTH_BYPASS=true` from `.env`, verify live Supabase authentication across `admin`, `manager`, and `employee` test accounts, and optionally delete `devMockStore.js` once live E2E integration passes.

## 1. Missing Supabase Configuration
- **Affected Feature:** Live authentication (`/login`, `/forgot-password`, `/reset-password`), token injection (`apiClient.js`), and live Module 3 API calls.
- **Existing Frontend Implementation:** `src/lib/supabaseClient.js` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, exposes `isSupabaseConfigured`, and displays a single unconfigured banner on `/login` (`LoginPage.jsx`) without any mock bypass.
- **Verified Backend Support:** Express `authenticateUser` (`backend/src/middleware/auth.middleware.js`) validates Supabase Bearer JWTs via `supabase.auth.getUser(token)`.
- **Exact Missing Requirement:** Local `frontend/.env` lacks populated `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (and `backend/.env` is not committed).
- **Temporary UI Behaviour:** Unconfigured `.env` keeps `isSupabaseConfigured = false`, disables live sign-in until configured, and relies on isolated Vitest mocks for automated verification.
- **Required Final Integration Action:** Copy Project URL and public anon/publishable key from Supabase Dashboard -> Project Settings -> API into `frontend/.env` and set `VITE_API_BASE_URL`.

## 2. Authorized Test Account
- **Affected Feature:** Live authenticated browser testing across all Module 3 routes (`/helpdesk/*`).
- **Existing Frontend Implementation:** `ProtectedRoute.jsx` enforces mandatory authentication and restricts `/helpdesk/*` to `admin`, `manager`, and `employee` roles (with `/helpdesk/reports` restricted to `admin` and `manager`).
- **Verified Backend Support:** Backend enforces Supabase Auth + `public.profiles.role IN ('admin', 'manager', 'employee')`.
- **Exact Missing Requirement:** No verified live test credentials and matching `public.profiles` rows are available locally.
- **Temporary UI Behaviour:** Unauthenticated users are redirected to `/login`; authenticated flows are verified in isolated Vitest suites only.
- **Required Final Integration Action:** Provision authorized `admin`, `manager`, and `employee` test users in Supabase Auth + `public.profiles` and run live E2E verification.

## 3. Current-User Profile Retrieval
- **Affected Feature:** Role resolution, RBAC (`rbac.js`, `helpdeskPermissions.js`), header identity (`Header.jsx`), `/profile` (`ProfilePage.jsx`).
- **Existing Frontend Implementation:** `resolveCurrentUserProfile()` (`src/lib/profileProvider.js`) implements Priority 1 (backend `/me` endpoint), Priority 2 (Supabase `public.profiles` query), and Priority 3 (`PROFILE_UNAVAILABLE` blocking state).
- **Verified Backend Support:** `attachUserProfile` (`backend/src/middleware/profile.middleware.js`) queries `public.profiles` server-side; `GET /api/helpdesk/auth-check` returns only `{ id, email }`. No `/api/auth/me` or `/api/profile` route exists.
- **Exact Missing Requirement:** Dedicated `GET /api/auth/me` (or `/api/profile`) endpoint returning `{ id, full_name, email, role, department }`.
- **Temporary UI Behaviour:** Falls back to Priority 2 Supabase `public.profiles` query; if blocked, displays explicit Profile Unavailable screen with Retry and Sign Out (never assigns a fallback role).
- **Required Final Integration Action:** Add `GET /api/auth/me` on Express, enable `AUTH_INTEGRATION_FLAGS.hasVerifiedBackendProfileEndpoint = true`, and wire the endpoint into `profileProvider.js`.

## 4. Profile RLS Verification
- **Affected Feature:** Browser-side `public.profiles` read in `profileProvider.js` Priority 2.
- **Existing Frontend Implementation:** Explicitly catches Postgres/Supabase permission errors (`42501`) and enters `AUTH_STATUS.PROFILE_UNAVAILABLE`.
- **Verified Backend Support:** Base `public.profiles` DDL and RLS policies live in Supabase outside `backend/migrations/`.
- **Exact Missing Requirement:** Verification that Supabase `public.profiles` permits `SELECT` where `auth.uid() = id` for `authenticated` users.
- **Temporary UI Behaviour:** Transitions cleanly to account-configuration error state if RLS blocks browser queries.
- **Required Final Integration Action:** Confirm `public.profiles` RLS policies in Supabase or eliminate direct browser table reads via `GET /api/auth/me`.

## 5. Registration Provisioning
- **Affected Feature:** `/register` (`RegisterPage.jsx`).
- **Existing Frontend Implementation:** Full registration form UI with validation and zero role selection, gated behind `AUTH_INTEGRATION_FLAGS.hasVerifiedRegistrationProvisioning`.
- **Verified Backend Support:** No `/api/auth/register` endpoint or SQL `auth.users` -> `public.profiles` trigger found in `backend/migrations/`.
- **Exact Missing Requirement:** Server-side provisioning or Supabase trigger creating a default `public.profiles` row upon signup.
- **Temporary UI Behaviour:** Submits show a clear notice that self-registration is paused pending backend provisioning.
- **Required Final Integration Action:** Implement signup provisioning trigger/endpoint, then enable `hasVerifiedRegistrationProvisioning = true`.

## 6. OTP Configuration
- **Affected Feature:** `/verify-otp` (`VerifyOtpPage.jsx`, `OtpInput.jsx`).
- **Existing Frontend Implementation:** 6-digit OTP UI with paste, keyboard navigation, backspace, and 60s resend cooldown, gated behind `AUTH_INTEGRATION_FLAGS.hasVerifiedSixDigitOtpEmailFlow`.
- **Verified Backend Support:** Delegated to Supabase Auth email templates; no Express OTP endpoints exist.
- **Exact Missing Requirement:** Confirmation that Supabase email templates emit 6-digit `{{ .Token }}` codes instead of confirmation links only.
- **Temporary UI Behaviour:** Displays pending configuration state before submitting verification requests.
- **Required Final Integration Action:** Verify Supabase email template configuration and set `hasVerifiedSixDigitOtpEmailFlow = true`.

## 7. User Directory (`GET /api/helpdesk/users` or `/api/users`)
- **Affected Feature:**
  - Project member addition (`POST /api/helpdesk/projects/:id/members`) on `/helpdesk/projects/:id`.
  - Admin creating/reassigning standalone (projectless) tickets or tasks.
  - Ticket/task assignee lookup across all org users outside existing project members.
- **Existing Frontend Implementation:**
  - `ProjectDetailPage.jsx` lists/removes members via verified `GET/DELETE /projects/:id/members` and disables the `Add Member` UI with an explicit user-directory blocker explanation.
  - `TicketDetailPage.jsx`, `TaskFormModal.jsx`, and `TaskDetailPage.jsx` build assignee dropdowns strictly from verified project members (`GET /projects/:id/members`) + project manager (`project.manager_id`).
- **Verified Backend Support:** No `GET /api/helpdesk/users` or `/api/users` route exists.
- **Exact Missing Requirement:** Role-safe user directory endpoint returning `{ id, full_name, email, role, department }` for authorized admin/manager assignment pickers.
- **Temporary UI Behaviour:** Project member addition is disabled with explanatory notice; project-scoped ticket/task assignment uses verified project members.
- **Required Final Integration Action:** Add authorized user directory endpoint, create a directory query hook, and enable `Add Member` selector in `ProjectDetailPage.jsx`.

## 8. Deleted-Task Listing (`GET /api/helpdesk/tasks?deleted=true` or `/deleted`)
- **Affected Feature:** Trash view and one-click restore on `/helpdesk/tasks` (`TasksListPage.jsx`).
- **Existing Frontend Implementation:** Role-gated `Deleted Tasks & Restoration` tab for admins and managers with explicit missing-listing notice plus prepared `Restore Task by UUID` form calling `PATCH /api/helpdesk/tasks/:id/restore`.
- **Verified Backend Support:** `DELETE /api/helpdesk/tasks/:id` soft-deletes (`is_deleted = TRUE`) and `PATCH /api/helpdesk/tasks/:id/restore` restores, but `GET /api/helpdesk/tasks` filters `WHERE t.is_deleted = FALSE`.
- **Exact Missing Requirement:** Endpoint to list soft-deleted tasks (`is_deleted = TRUE`) scoped to admin / owning manager.
- **Temporary UI Behaviour:** Shows explicit explanation of missing deleted-task listing API and allows restoring by known Task UUID.
- **Required Final Integration Action:** Expose deleted-tasks listing endpoint from Akash and wire the restoration table rows on `/helpdesk/tasks`.

## 9. Historical Chart Data (`Task Overview`)
- **Affected Feature:** Grouped bar chart (`Task Overview`: Monday–Saturday Assigned vs Completed) on `/helpdesk` (`HelpdeskDashboardPage.jsx`, `TaskOverviewChart.jsx`).
- **Existing Frontend Implementation:** `TaskOverviewChart.jsx` renders grouped bars when provided `data`, or displays a clear "Historical daily trend unavailable" placeholder when `data` is `null`.
- **Verified Backend Support:** `GET /api/helpdesk/tasks` returns current tasks (`created_at`, `completed_at`, `status`) without a dedicated historical daily assigned/completed snapshot endpoint.
- **Exact Missing Requirement:** Backend analytics/trend endpoint returning daily assigned vs completed task counts (without omitting reassigned tasks).
- **Temporary UI Behaviour:** Passes `data={null}` so no fabricated chart values are displayed.
- **Required Final Integration Action:** Connect to verified analytics/trend endpoint in Phase 4 (`/reports/summary` or dedicated trend endpoint).

## 10. Active Timer Lookup (Phase 4 Prep)
- **Affected Feature:** Global running timer banner and Task Detail Time Tracking (`TaskDetailPage.jsx`).
- **Existing Frontend Implementation:** Phase 4 placeholder card on `/helpdesk/tasks/:id` showing backend `actual_hours`. Service method scope reserved in Phase 4.
- **Verified Backend Support:** `POST /api/helpdesk/tasks/:id/timer` supports `{ action: 'start' | 'stop' }` and `GET /api/helpdesk/tasks/:taskId/time-logs` returns task logs, but no global `GET /api/helpdesk/timer/active` endpoint exists for current user.
- **Exact Missing Requirement:** Endpoint returning the currently running timer (if any) across all tasks for the authenticated user.
- **Temporary UI Behaviour:** Task Detail renders Phase 4 integration card with `actual_hours`.
- **Required Final Integration Action:** Implement global active timer lookup or inspect task time logs per open task in Phase 4.

## 11. Attachment Deletion (Phase 4 Prep)
- **Affected Feature:** Attachment management on `/helpdesk/tickets/:id` and `/helpdesk/tasks/:id`.
- **Existing Frontend Implementation:** Phase 4 integration placeholder sections on `TicketDetailPage.jsx` and `TaskDetailPage.jsx`.
- **Verified Backend Support:** Upload, link, list, and signed download routes exist in `attachment.routes.js`; no `DELETE /api/helpdesk/attachments/:id` endpoint exists.
- **Exact Missing Requirement:** Attachment deletion endpoint (both metadata row and Supabase Storage object cleanup).
- **Temporary UI Behaviour:** Deferred to Phase 4.
- **Required Final Integration Action:** Wire upload/list/download in Phase 4 and disable attachment deletion until backend DELETE route exists.

## 12. Time-Log Editing and Deletion (Phase 4 Prep)
- **Affected Feature:** Time log corrections on `/helpdesk/tasks/:id`.
- **Existing Frontend Implementation:** Deferred to Phase 4 (`TaskDetailPage.jsx` placeholder card).
- **Verified Backend Support:** `POST /api/helpdesk/tasks/:id/time-logs` and `GET /api/helpdesk/tasks/:taskId/time-logs` exist; no `PATCH` or `DELETE` time-log endpoints exist.
- **Exact Missing Requirement:** Endpoints for updating or deleting erroneous manual time logs.
- **Temporary UI Behaviour:** Deferred to Phase 4.
- **Required Final Integration Action:** Implement append-only logging UI in Phase 4 unless Akash adds edit/delete routes.

## 13. Newly Discovered Phase 3 Backend Contract Details & Gaps
- **Ticket Editing & Deletion (`TicketDetailPage.jsx`):** Backend supports `PATCH /tickets/:id/status`, `/assign`, `/priority` ONLY. There is no `PUT`/`PATCH /tickets/:id` (edit title/description/category) or `DELETE /tickets/:id`. UI strictly omits unsupported edit/delete actions.
- **Detail Endpoints Omitting Joined Fields (`TicketDetailPage.jsx`, `TaskDetailPage.jsx`, `ProjectDetailPage.jsx`):**
  - `GET /api/helpdesk/tickets/:id` returns `project_name` and `raised_by_name`, but **omits `manager_id`** for project manager ownership checks. `TicketDetailPage.jsx` loads `useProjectDetailQuery(ticket.project_id)` to resolve `project.manager_id` cleanly.
  - `GET /api/helpdesk/tasks/:id` returns `actual_hours` but **omits `project_name`, `assigned_to_name`, and `created_by_name`**. `TaskDetailPage.jsx` enriches display labels from `useTasksQuery()`, `useProjectsQuery()`, and `useProjectMembersQuery()`.
  - `GET /api/helpdesk/projects/:id` returns `member_count` and `progress_percent` but **omits `manager_name`**. `ProjectDetailPage.jsx` resolves `manager_name` from `useProjectsQuery()` when available.
- **Recommended Backend Enhancement:** Join `manager_name` on `GET /projects/:id`, `project_name`/`assigned_to_name`/`created_by_name` on `GET /tasks/:id`, and `project_manager_id` on `GET /tickets/:id` during backend hardening.

## 14. Shared Shell Integration (Phase 5)
- **Affected Feature:** `Sidebar.jsx`, `Header.jsx`, `PlatformShellLayout.jsx`, and cross-module routes (`/dashboard`, `/field-work`, `/meetings`, `/spardha`, `/reports`, `/users`, `/settings`).
- **Existing Frontend Implementation:** Kept decoupled from `modules/helpdesk/` inside `src/common/` and `src/layouts/`; `Header.jsx` already integrates live Module 3 notifications (`notificationsService`).
- **Verified Backend Support:** N/A (Frontend shell).
- **Exact Missing Requirement:** Cross-team integration with `feature/module2-meetings` and Module 1/4 frontends.
- **Temporary UI Behaviour:** Non-Module-3 sidebar routes render `ModulePlaceholderPage.jsx`.
- **Required Final Integration Action:** Coordinate shared shell reconciliation in Phase 5.
