# Unified Work & Learning Platform — Module 3 Backend

Backend API service for **Module 3: Helpdesk and Task Management**, built with Node.js (ES modules), Express 5, Supabase Auth, Supabase Storage, and PostgreSQL (`pg`).

## 1. Architecture

```text
backend/
├── migrations/
│   └── 001_module3_indexes_and_constraints.sql
├── postman/
│   └── module3_helpdesk.postman_collection.json
├── src/
│   ├── app.js                 # Express app, middleware & route mounting
│   ├── server.js              # HTTP server startup & DB check
│   ├── config/                # PostgreSQL pool & Supabase client
│   ├── controllers/           # HTTP request/response handlers
│   ├── middleware/            # Auth, profile, RBAC, Multer upload, 404 & error handler
│   ├── models/                # Parameterized PostgreSQL queries & transactions
│   ├── routes/                # Express routers
│   ├── services/              # Business logic & input validation
│   └── utils/                 # Shared validation, authorization & storage helpers
├── tests/
│   ├── validation.test.js     # Unit tests for validation & error mapping
│   └── api.e2e.test.js        # Live E2E API, RBAC & storage tests
├── .env.example
└── package.json
```

---

## 2. Installation

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env` with your environment credentials (never commit `.env`).

---

## 3. Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | HTTP port for the Express server | `5000` |
| `DATABASE_URL` | PostgreSQL connection string (Supabase pooler/direct) | `postgresql://postgres.<ref>:<password>@...` |
| `SUPABASE_URL` | Supabase project base URL | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only; used for Auth verification & private Storage bucket) | `<service-role-key>` |

| `SMTP_HOST` | SMTP host for reminder & notification emails | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (`587` STARTTLS / `465` TLS) | `587` |
| `SMTP_SECURE` | Use implicit TLS (`true`/`false`) | `false` |
| `SMTP_USER` | SMTP username | `noreply@example.com` |
| `SMTP_PASS` | SMTP password or app password | `<smtp-password>` |
| `SMTP_FROM` | Default From address | `"Platform <no-reply@example.com>"` |
| `ENABLE_HELPDESK_CRON` | Enable Module 3 `Asia/Kolkata` reminder & escalation cron (`true`/`false`) | `true` |
| `DISABLE_HELPDESK_EMAILS` | Disable Module 3 email delivery (`true`/`false`) | `false` |

---

## 4. Database Setup & Migrations

Module 3 uses the following `public` tables in Supabase PostgreSQL:

- `profiles`, `projects`, `project_members`
- `tickets`, `ticket_comments`, `ticket_history`
- `tasks`, `subtasks`, `task_comments`, `task_history`, `time_logs`
- `attachments`, `notifications`, `helpdesk_email_log`

Apply the Module 3 migrations in order (`migrations/001_module3_indexes_and_constraints.sql`, `migrations/002_module3_tickets_phase2.sql`, `migrations/003_module3_tasks_links_phase3.sql`, `migrations/004_module3_time_logs_phase4.sql`, `migrations/005_module3_notifications_phase5.sql`):

```bash
cd backend
node --input-type=module -e '
import fs from "fs";
import pool from "./src/config/db.js"; 
await pool.query(fs.readFileSync("./migrations/001_module3_indexes_and_constraints.sql", "utf8"));
await pool.query(fs.readFileSync("./migrations/002_module3_tickets_phase2.sql", "utf8"));
await pool.query(fs.readFileSync("./migrations/003_module3_tasks_links_phase3.sql", "utf8"));
await pool.query(fs.readFileSync("./migrations/004_module3_time_logs_phase4.sql", "utf8"));
await pool.query(fs.readFileSync("./migrations/005_module3_notifications_phase5.sql", "utf8"));
await pool.end();
'
```

Ensure the private Supabase Storage bucket `module3-attachments` exists:

```bash
cd backend
node src/utils/testStorage.js
```

---

## 5. Authentication

Every `/api/helpdesk/*` endpoint requires a Supabase Auth JWT access token in the `Authorization` header:

```http
Authorization: Bearer <supabase_access_token>
```

Middleware pipeline on `/api/helpdesk`:
1. `authenticateUser` — verifies token via `supabase.auth.getUser(token)` (`401` if missing/invalid/expired).
2. `attachUserProfile` — loads `public.profiles` (`403` if profile missing).
3. `authorizeRoles("admin", "manager", "employee")` — blocks `content_writer`, `student`, and `guest` (`403`).

> Because the backend queries PostgreSQL directly through `pg`, Supabase RLS does not enforce row-level rules on pool connections; all role and resource ownership checks are enforced in Express and SQL queries.

---

## 6. Role-Permission Matrix

| Resource / Action | Admin | Manager | Employee |
|---|---|---|---|
| Create project (`POST /projects`) | Yes | Yes (own `manager_id` only) | No (`403`) |
| View projects (`GET /projects`, `GET /projects/:id`) | All active | Managed projects only | Member projects only |
| Update / Delete project (`PUT`, `DELETE /projects/:id`) | All active | Managed projects only (cannot reassign `manager_id`) | No (`403`) |
| Manage project members (`POST`, `DELETE /projects/:id/members`) | All active projects | Managed projects only (`employee` profiles only) | No (`403`) |
| View project members (`GET /projects/:id/members`) | All active projects | Managed projects only | Member projects only |
| Raise ticket (`POST /tickets`) | Yes | Managed project or general | Member project or general (cannot set `assigned_to`) |
| View / Comment / Update status on ticket | All active | Managed project tickets, or raised by / assigned to self | Tickets raised by or assigned to self |
| Assign / Update priority on ticket | Yes | Managed project tickets | No (`403`) |
| Create task (`POST /tasks`) | Yes (`project_id` optional) | Managed projects only | Member projects only (no `urgent`, no `assigned_to` override, cannot set `completed`) |
| View / Update / Status / Kanban move / Subtasks / Comments / Attachments on task | All active | Managed project tasks | Assigned tasks in active member projects (cannot edit `priority`/`assigned_to` or set `completed`); subtask assignees can view parent task, own subtask (status-only), read/post parent comments, and view/download parent attachments |
| Assign / Delete / Restore task & Delete subtask | Yes | Managed project tasks | No (`403`) |
| Calendar tasks (`GET /calendar/tasks`, `GET /calendar/tasks.ics`) | All active | Managed project tasks | Assigned tasks in active member projects |
| My Work (`GET /my-work`) | Own items (`overdue`, `due_today`, `due_this_week` IST) | Own items | Own items |
| Reports (`GET /reports/summary`, `GET /reports/export`) | All active projects | Managed projects only | No (`403`) |

---

## 7. API Endpoints

### Health & Auth
- `GET /` — API banner (`200`)
- `GET /api/health` — Server health check (`200`)
- `GET /api/helpdesk/auth-check` — Verify Bearer token (`200` / `401`)

### Projects & Members (`/api/helpdesk/projects`)
- `GET /` — List accessible active projects (includes `progress_percent`)
- `POST /` — Create project (`admin`, `manager`)
- `GET /:id` — Get project by ID (includes `progress_percent`)
- `PUT /:id` — Update project (`admin`, `manager`)
- `DELETE /:id` — Soft delete project (`admin`, `manager`)
- `GET /:id/members` — List project members
- `POST /:id/members` — Add `employee` to project (`admin`, `manager`; `409` on duplicate)
- `DELETE /:id/members/:userId` — Remove member (`admin`, `manager`)

### Tickets (`/api/helpdesk/tickets`)
- `POST /` — Create ticket (`priority`: `low | medium | high | urgent`). Auto-generates unique `ticket_code` (`TKT-0001`) and SLA `due_at` (`urgent` 4h, `high` 8h, `medium` 24h, `low` 72h) unless `due_at` is manually set (`admin`/`manager` only; `403` for employees).
- `GET /` — List accessible tickets (excludes soft-deleted projects; includes `is_overdue`)
- `GET /:id` — Get ticket by ID (includes `ticket_code`, `due_at_manual`, and `is_overdue`)
- `PATCH /:id/assign` — Assign ticket & record `ticket_history` (`admin`, `manager`; blocked on `resolved`/`closed`)
- `PATCH /:id/status` — Update ticket status (`open -> assigned -> in_progress -> resolved -> closed`, `in_progress <-> pending`, and reopen from `resolved`/`closed` to `open`/`assigned`) & record `ticket_history`. Assignee/`admin` resolves; raiser/project manager/`admin` closes; raiser/`admin`/manager-assignee reopens.
- `PATCH /:id/priority` — Update priority (`admin`, `manager`; recalculates `due_at` from `created_at` unless `due_at_manual` is `true`)
- `POST /:id/comments` — Add comment (`{ "comment": "..." }`)
- `GET /:id/comments` — List comments
- `GET /:id/history` — Get ticket history

### Tasks, Subtasks & Comments (`/api/helpdesk/tasks`)
- `POST /` — Create task (`priority`: `low | medium | high | urgent`, `status`: `todo | in_progress | review | completed | blocked`, `estimated_hours >= 0`, `source`: `manual | meeting | field`; setting `completed` restricted to `manager`/`admin`)
- `GET /` — List accessible active tasks
- `GET /:id` — Get task by ID (includes `estimated_hours` and `actual_hours`)
- `PATCH /:id` — Update task (setting `completed` restricted to `manager`/`admin`)
- `PATCH /:id/assign` — Assign task & record `task_history` (`admin`, `manager`)
- `PATCH /:id/status` — Update status & record `task_history` (setting `completed` restricted to `manager`/`admin`)
- `PATCH /:id/move` — Move Kanban status & record `task_history` (setting `completed` restricted to `manager`/`admin`)
- `GET /:id/history` — Get task history
- `DELETE /:id` — Soft delete task (`admin`, `manager`)
- `PATCH /:id/restore` — Restore soft-deleted task (`admin`, `manager`)
- `POST /:id/timer` — Start or stop user timer (`{ "action": "start" | "stop" }`; max 1 active timer per user enforced in DB)
- `POST /:taskId/time-logs` — Log time manually (`{ "minutes": 30 }` or `{ "start_time": "...", "end_time": "..." }`)
- `GET /:taskId/time-logs` — List task time logs with `total_minutes` and `actual_hours`
- `POST /:taskId/subtasks` — Create subtask (`status`: `todo | in_progress | completed | blocked`)
- `GET /:taskId/subtasks` — List subtasks
- `PATCH /subtasks/:id` — Update subtask
- `DELETE /subtasks/:id` — Delete subtask (`admin`, `manager`)
- `POST /:taskId/comments` — Add task comment
- `GET /:taskId/comments` — List task comments

### Attachments & Web Links (`/api/helpdesk`)
- `POST /tickets/:ticketId/attachments` — Upload file (`multipart/form-data`, field `file`, max `10 MB`, allowed: JPEG/PNG/WEBP/PDF/TXT/DOC/DOCX)
- `POST /tickets/:ticketId/links` — Add web link (`http`/`https` only) to a ticket
- `GET /tickets/:ticketId/attachments` — List ticket attachments and web links
- `POST /tasks/:taskId/attachments` — Upload file to task
- `POST /tasks/:taskId/links` — Add web link (`http`/`https` only) to a task
- `GET /tasks/:taskId/attachments` — List task attachments and web links
- `GET /attachments/:attachmentId/download` — Generate `600`s signed download URL (`400` on web links)

### Kanban & Calendar
- `GET /api/helpdesk/projects/:projectId/kanban` — Grouped Kanban board (`todo`, `in_progress`, `review`, `completed`, `blocked`)
- `PATCH /api/helpdesk/projects/tasks/:taskId/move` — Move task between Kanban columns (alias: `PATCH /api/helpdesk/tasks/:id/move`; setting `completed` restricted to `manager`/`admin`)
- `GET /api/helpdesk/calendar/tasks?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` — Calendar items (`type`: `task | subtask | ticket`, including projectless tasks) in range
- `GET /api/helpdesk/calendar/tasks.ics` — Authenticated iCalendar (`.ics`) download of the user's deadlines (supports optional `startDate` & `endDate` query filters)

### My Work & Reports
- `GET /api/helpdesk/my-work` — Authenticated user's active tickets, tasks, and subtasks grouped into `overdue`, `due_today`, and `due_this_week` in `Asia/Kolkata`
- `GET /api/helpdesk/reports/summary` — Ticket counts (`open`, `closed`, `overdue`, `by_status`), overdue tasks, hours by person, and hours by project (`admin` sees all; `manager` sees managed projects; `employee` receives `403`; supports optional `projectId` filter)
- `GET /api/helpdesk/reports/export` — Downloads the same report summary as an `.xlsx` workbook (`Summary`, `Overdue Tasks`, `Hours By Person`, `Hours By Project`)

### Notifications, Mentions & Scheduled Reminders (`/api/helpdesk/notifications`)
- `GET /api/helpdesk/notifications?unreadOnly=true&limit=50` — List current user's notifications and `unread_count`
- `PATCH /api/helpdesk/notifications/:id/read` — Mark a notification as read (`403` for another user's notification)
- `PATCH /api/helpdesk/notifications/read-all` — Mark all current user's notifications as read
- Ticket & task comments automatically detect `@Full Name` mentions strictly among users who can access that item, persisting notifications and sending best-effort emails (without failing API requests on SMTP errors).
- `node-cron` (`Asia/Kolkata`) sends deduplicated reminders for tasks due tomorrow / overdue tasks and escalates overdue tickets once to the project manager (or admins when `project_id` is null).

### HTTP Status Codes
`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error` (internal details masked in 500 responses).

---

## 8. Running Tests & Postman

### Automated Unit + E2E Suite
```bash
cd backend
npm test
```
- [tests/validation.test.js](file:///home/akash/Desktop/industry_project/backend/tests/validation.test.js) & `tests/phase1.unit.test.js`–`tests/phase6.unit.test.js`: unit tests for validation, ticket SLA/state transitions, access control, time tracking, mentions/mailer, `.ics` generation, and `.xlsx` export.
- [tests/api.e2e.test.js](file:///home/akash/Desktop/industry_project/backend/tests/api.e2e.test.js): live integration suite creating ephemeral Supabase users (`admin`, `manager1`, `manager2`, `emp1`, `emp2`, `student`), exercising every Module 3 endpoint, authorization boundary, attachment/link upload, time tracking, notifications/reminders, reports, `.ics` download, and cleaning up all test users, rows, and storage files on completion.

### Postman Collection
Import `backend/postman/module3_helpdesk.postman_collection.json` into Postman and set `baseUrl` and bearer token collection variables (`adminToken`, `managerToken`, `employeeToken`, `studentToken`).

---

## 9. Deployment (Ubuntu / Production)

1. Provision Node.js (v20+ LTS) and configure environment variables (`PORT`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
2. Install production dependencies:
   ```bash
   cd backend
   npm ci --omit=dev
   ```
3. Run Module 3 migrations `001` through `005` in `migrations/` and verify storage bucket `module3-attachments` via `node src/utils/testStorage.js`.
4. Start with a process manager (e.g., `pm2` or `systemd`):
   ```bash
   NODE_ENV=production npm start
   ```
5. Place behind Nginx / reverse proxy with HTTPS and verify `GET /api/health` returns `200`.

---

## 10. Module 4: Spardha Pariksha Backend (`/api/exams`)

Added beside Module 3 without modifying Module 3 files or existing database tables.

### Setup & Migration
1. Apply `backend/migrations/101_module4_tables.sql` (creates 13 UUID tables with RLS enabled and no public policies).
2. Apply `backend/migrations/102_module4_hardening.sql` (records `test_attempts.answers`, `uq_test_attempts_open`, and `uq_tests_daily_quiz_date` idempotently).
3. Ensure private Supabase Storage bucket `module4-content` exists.
4. Optional SMTP variables in `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ENABLE_EXAM_REMINDER_CRON`, `DISABLE_EXAM_EMAILS`).

### Endpoints (`/api/exams`)
- **Public (Visitor):** `GET /`, `GET /categories`, `GET /dates?month=&year=` (supports past months), `GET /closing-soon?days=7`, `GET /gk`, `GET /blogs`, `GET /blogs/:id`, `GET /:id`
- **Student (`student`, `admin`):** `POST /:id/follow`, `DELETE /:id/follow`, `GET /notes`, `GET /notes/:id/download`, `GET /videos`, `GET /tests`, `GET /tests/:id`, `PATCH /tests/:id/answers`, `POST /tests/:id/submit`, `GET /results/:id`, `GET /quiz/today`, `GET /me/dashboard`, `GET /summary`
- **Admin / Content Writer (`content_writer`, `admin` under `/api/exams/admin`):** `GET/POST/GET :id/PUT/DELETE /exams`, `GET/POST/GET :id/PUT/DELETE /dates`, `GET/POST/GET :id/PUT/DELETE /notes` (PDF ≤ 10 MB), `GET/POST/GET :id/PUT/DELETE /videos`, `GET/POST/GET :id/PUT/DELETE /questions`, `POST /questions/upload` (`.xlsx` only, ≤ 1000 rows, EN + Marathi), `GET/POST/GET :id/PUT/DELETE /tests`, `GET/POST/GET :id/PUT/DELETE /gk`, `GET/POST/GET :id/PUT/DELETE /blogs` (image ≤ 5 MB)

### Sample Data Scripts (dry-run by default)
- Seed drafts: `node scripts/seedModule4Sample.js --apply`
- Remove `[SAMPLE]` rows: `node scripts/removeModule4Sample.js --apply`

### Tests, Docs & Postman
- Unit tests: `cd backend && ENABLE_HELPDESK_CRON=false ENABLE_EXAM_REMINDER_CRON=false DISABLE_EXAM_EMAILS=true node --test tests/validation.test.js tests/phase*.unit.test.js tests/module4.unit.test.js`
- API tests: `cd backend && ENABLE_HELPDESK_CRON=false ENABLE_EXAM_REMINDER_CRON=false DISABLE_EXAM_EMAILS=true node --test tests/module4.api.test.js`
- Postman collection: `backend/postman/module4_exams.postman_collection.json`
- API reference: `docs/module4_api.md`
- Test cases doc: `docs/module4_test_cases.md`

