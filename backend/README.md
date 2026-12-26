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

---

## 4. Database Setup & Migrations

Module 3 uses the following `public` tables in Supabase PostgreSQL:

- `profiles`, `projects`, `project_members`
- `tickets`, `ticket_comments`, `ticket_history`
- `tasks`, `subtasks`, `task_comments`, `task_history`
- `attachments`

Apply the non-destructive indexes and date integrity constraints migration (`migrations/001_module3_indexes_and_constraints.sql`):

```bash
cd backend
node --input-type=module -e '
import fs from "fs";
import pool from "./src/config/db.js";
await pool.query(fs.readFileSync("./migrations/001_module3_indexes_and_constraints.sql", "utf8"));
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
| View / Comment / Update status on ticket | All active | Managed project tickets | Tickets raised by or assigned to self |
| Assign / Update priority on ticket | Yes | Managed project tickets | No (`403`) |
| Create task (`POST /tasks`) | Yes (`project_id` optional) | Managed projects only | Member projects only (no `urgent`, no `assigned_to` override) |
| View / Update / Status / Kanban move / Subtasks / Comments / Attachments on task | All active | Managed project tasks | Assigned tasks in active member projects (cannot edit `priority`/`assigned_to`) |
| Assign / Delete / Restore task & Delete subtask | Yes | Managed project tasks | No (`403`) |
| Calendar tasks (`GET /calendar/tasks`) | All active | Managed project tasks | Assigned tasks in active member projects |

---

## 7. API Endpoints

### Health & Auth
- `GET /` — API banner (`200`)
- `GET /api/health` — Server health check (`200`)
- `GET /api/helpdesk/auth-check` — Verify Bearer token (`200` / `401`)

### Projects & Members (`/api/helpdesk/projects`)
- `GET /` — List accessible active projects
- `POST /` — Create project (`admin`, `manager`)
- `GET /:id` — Get project by ID
- `PUT /:id` — Update project (`admin`, `manager`)
- `DELETE /:id` — Soft delete project (`admin`, `manager`)
- `GET /:id/members` — List project members
- `POST /:id/members` — Add `employee` to project (`admin`, `manager`; `409` on duplicate)
- `DELETE /:id/members/:userId` — Remove member (`admin`, `manager`)

### Tickets (`/api/helpdesk/tickets`)
- `POST /` — Create ticket (`priority`: `low | medium | high | urgent`)
- `GET /` — List accessible tickets (excludes soft-deleted projects)
- `GET /:id` — Get ticket by ID
- `PATCH /:id/assign` — Assign ticket & record `ticket_history` (`admin`, `manager`)
- `PATCH /:id/status` — Update ticket status (`open | assigned | in_progress | pending | resolved | closed`) & record `ticket_history`
- `PATCH /:id/priority` — Update priority (`admin`, `manager`)
- `POST /:id/comments` — Add comment (`{ "comment": "..." }`)
- `GET /:id/comments` — List comments
- `GET /:id/history` — Get ticket history

### Tasks, Subtasks & Comments (`/api/helpdesk/tasks`)
- `POST /` — Create task (`priority`: `low | medium | high | urgent`, `status`: `todo | in_progress | review | completed | blocked`)
- `GET /` — List accessible active tasks
- `GET /:id` — Get task by ID
- `PATCH /:id` — Update task
- `PATCH /:id/assign` — Assign task & record `task_history` (`admin`, `manager`)
- `PATCH /:id/status` — Update status & record `task_history`
- `PATCH /:id/move` — Move Kanban status & record `task_history`
- `GET /:id/history` — Get task history
- `DELETE /:id` — Soft delete task (`admin`, `manager`)
- `PATCH /:id/restore` — Restore soft-deleted task (`admin`, `manager`)
- `POST /:taskId/subtasks` — Create subtask (`status`: `todo | in_progress | completed | blocked`)
- `GET /:taskId/subtasks` — List subtasks
- `PATCH /subtasks/:id` — Update subtask
- `DELETE /subtasks/:id` — Delete subtask (`admin`, `manager`)
- `POST /:taskId/comments` — Add task comment
- `GET /:taskId/comments` — List task comments

### Attachments (`/api/helpdesk`)
- `POST /tickets/:ticketId/attachments` — Upload file (`multipart/form-data`, field `file`, max `10 MB`, allowed: JPEG/PNG/WEBP/PDF/TXT/DOC/DOCX)
- `GET /tickets/:ticketId/attachments` — List ticket attachments
- `POST /tasks/:taskId/attachments` — Upload file to task
- `GET /tasks/:taskId/attachments` — List task attachments
- `GET /attachments/:attachmentId/download` — Generate `600`s signed download URL

### Kanban & Calendar
- `GET /api/helpdesk/projects/:projectId/kanban` — Grouped Kanban board (`todo`, `in_progress`, `review`, `completed`, `blocked`)
- `PATCH /api/helpdesk/projects/tasks/:taskId/move` — Move task between Kanban columns (alias: `PATCH /api/helpdesk/tasks/:id/move`)
- `GET /api/helpdesk/calendar/tasks?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` — Calendar tasks in range

### HTTP Status Codes
`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error` (internal details masked in 500 responses).

---

## 8. Running Tests & Postman

### Automated Unit + E2E Suite
```bash
cd backend
npm test
```
- [tests/validation.test.js](file:///home/akash/Desktop/industry_project/backend/tests/validation.test.js): unit tests for UUID, strict calendar date, allowed fields, date formatting, and error handler mapping.
- [tests/api.e2e.test.js](file:///home/akash/Desktop/industry_project/backend/tests/api.e2e.test.js): live integration suite creating ephemeral Supabase users (`admin`, `manager1`, `manager2`, `emp1`, `emp2`, `student`), exercising every endpoint, authorization boundary, attachment upload/download, and cleaning up all test users, rows, and storage files on completion.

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
3. Run migration `migrations/001_module3_indexes_and_constraints.sql` and verify storage bucket `module3-attachments` via `node src/utils/testStorage.js`.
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
2. Ensure private Supabase Storage bucket `module4-content` exists.
3. Optional SMTP variables in `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ENABLE_EXAM_REMINDER_CRON`, `DISABLE_EXAM_EMAILS`).

### Endpoints (`/api/exams`)
- **Public (Visitor):** `GET /`, `GET /categories`, `GET /dates?month=&year=`, `GET /closing-soon?days=7`, `GET /gk`, `GET /blogs`, `GET /blogs/:id`, `GET /:id`
- **Student (`student`, `admin`):** `POST /:id/follow`, `DELETE /:id/follow`, `GET /notes`, `GET /notes/:id/download`, `GET /videos`, `GET /tests`, `GET /tests/:id`, `POST /tests/:id/submit`, `GET /results/:id`, `GET /quiz/today`, `GET /me/dashboard`, `GET /summary`
- **Admin / Content Writer (`content_writer`, `admin` under `/api/exams/admin`):** `POST/PUT /exams`, `POST/PUT /dates`, `POST/PUT /notes` (PDF), `POST/PUT /videos`, `GET/POST/PUT /questions`, `POST /questions/upload` (Excel), `POST/PUT /tests`, `POST/PUT /gk`, `POST/PUT /blogs` (image)

### Tests & Postman
- Run tests: `cd backend && npm test` (`module4.unit.test.js`, `module4.api.test.js`)
- Postman collection: `backend/postman/module4_exams.postman_collection.json`
- Test cases doc: `docs/module4_test_cases.md`

