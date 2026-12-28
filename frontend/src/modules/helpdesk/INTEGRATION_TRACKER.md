# Module 3 Frontend — Deferred Integration Tracker

This document tracks backend dependencies, deferred API wiring, and cross-module integration tasks identified during the repository audit and Phase 1 frontend foundation.

> **Strict Phase 1 Boundary:** No backend endpoints were invented or called prematurely, and no backend workarounds were added.

---

## 1. Authentication & Current-User Profile Retrieval
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `GET /api/helpdesk/auth-check` returns only `{ id, email }` from `req.user` (`authenticateUser` only; does not run `attachUserProfile`). No `/api/auth/*` or `/api/profile` endpoints exist.
- **Required Before Live Integration:**
  - Confirm whether `public.profiles` has RLS allowing an authenticated user to `SELECT` their own profile via `@supabase/supabase-js`, **or** add a shared `GET /api/auth/me` (and `PUT /api/auth/profile`) endpoint returning `{ id, full_name, email, role, department }`.
  - Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env`.
  - Replace `DEV_PREVIEW_IDENTITY` in `src/context/AuthContext.jsx` with live profile hydration.

## 2. Registration & Automatic Profile Creation
- **Status:** Deferred (Backend / Supabase trigger confirmation required)
- **Current Backend State:** No `/register` or `/signup` Express endpoint exists; `public.profiles` is queried by `attachUserProfile` (`403` if missing).
- **Required Before Live Integration:**
  - Verify whether a Supabase Auth database trigger automatically inserts into `public.profiles` upon `supabase.auth.signUp()`, or implement a shared registration/onboarding endpoint.

## 3. User Directory & Assignment Selection
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `POST /api/helpdesk/projects/:id/members`, `PATCH /api/helpdesk/tasks/:id/assign`, `PATCH /api/helpdesk/tickets/:id/assign`, and `@Full Name` comment mentions require user UUIDs / full names, but no endpoint lists assignable `employee` or `manager` profiles globally. (`GET /api/helpdesk/projects/:id/members` only lists members already added to a project.)
- **Required Before Live Integration:**
  - Request a `GET /api/helpdesk/users` (with optional `?role=employee|manager` filter) endpoint from Akash for member pickers, assignee dropdowns, and `@mention` autocomplete.

## 4. Deleted Task Listing (Task Restoration UI)
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `PATCH /api/helpdesk/tasks/:id/restore` exists for `admin`/`manager`, but `GET /api/helpdesk/tasks` filters `is_deleted = FALSE`.
- **Required Before Live Integration:**
  - Request `GET /api/helpdesk/tasks?deleted=true` or `GET /api/helpdesk/tasks/deleted` from Akash to render a Trash / Restore view.

## 5. Global Active Timer Lookup
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `POST /api/helpdesk/tasks/:id/timer` enforces max 1 active timer per user globally (`409 Conflict` if another task timer is running), and `GET /api/helpdesk/tasks/:taskId/time-logs` is scoped to a single task.
- **Required Before Live Integration:**
  - Request `GET /api/helpdesk/tasks/timer/active` (or include `active_timer` in `GET /api/helpdesk/my-work`) so the UI can display and stop any active timer globally without polling every task.

## 6. Attachment Deletion
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `attachment.routes.js` supports file upload, web link creation, listing, and 600s signed download URLs, but has no `DELETE` route.
- **Required Before Live Integration:**
  - Request `DELETE /api/helpdesk/attachments/:attachmentId` if users should be able to remove uploaded files or web links.

## 7. Time-Log Editing & Deletion
- **Status:** Deferred (Backend endpoint missing)
- **Current Backend State:** `timeLog.model.js` supports starting/stopping timers, creating manual entries, and reading logs, but has no `PATCH` or `DELETE` routes for existing time logs.
- **Required Before Live Integration:**
  - Request `PATCH /api/helpdesk/time-logs/:id` and `DELETE /api/helpdesk/time-logs/:id` (with appropriate RBAC) if manual log corrections are required.

## 8. Historical Dashboard Chart Data & Status Mapping
- **Status:** Documented (Mock preview in Phase 1)
- **Tickets by Status Doughnut Mapping:**
  - The visual reference groups tickets into **3 visual buckets**: `Open`, `In Progress`, and `Resolved`.
  - The backend `ticket.model.js` supports **6 statuses**: `open`, `assigned`, `in_progress`, `pending`, `resolved`, `closed` (`GET /api/helpdesk/reports/summary` returns `by_status` for all 6, plus `open` = non-resolved/closed and `closed` = resolved+closed).
  - When wired to live backend data, map cleanly and transparently without misrepresenting counts (e.g., `Open` = `open` + `assigned`, `In Progress` = `in_progress` + `pending`, `Resolved` = `resolved` + `closed`, with exact sub-counts visible in tooltips/detail views).
  - Note: `GET /api/helpdesk/reports/summary` returns `403` for `employee` role; for `employee` users, dashboard KPIs/charts must derive from accessible `GET /api/helpdesk/tickets`, `GET /api/helpdesk/tasks`, and `GET /api/helpdesk/my-work` rather than calling `/reports/summary`.
- **Task Overview Grouped Bar Chart (Mon–Sat):**
  - The backend does **not** currently expose a weekday-grouped historical Assigned vs Completed aggregation endpoint. `Task Overview` uses explicitly labelled Phase 1 development preview fixtures in `src/modules/helpdesk/mocks/dashboardMockData.js`.

## 9. Common Frontend Shell Integration
- **Status:** Deferred (Cross-team alignment required)
- **Notes:**
  - `origin/feature/module2-meetings` contains a `frontend/src/common/` shell (`Sidebar.jsx`, `Header.jsx`, `StatusPill.jsx`, `Toast.jsx`) built with Tailwind v4 + Lucide icons and Module 2 branding/mock data.
  - Phase 1 keeps shared shell components in `frontend/src/common/` and `frontend/src/layouts/` cleanly decoupled so Module 3 (`frontend/src/modules/helpdesk/`) can be mounted directly into the unified team shell once all modules align on routing, role-based sidebar filtering, and live `AuthContext`.
