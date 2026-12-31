# Module 4: Spardha Pariksha — Test Cases

| ID | Feature | Scenario | Expected Result |
| --- | --- | --- | --- |
| TC-01 | M4-01 | Visitor filters `GET /api/exams?category=State&q=MPSC` | `200`, only `published` matching exams |
| TC-02 | M4-01 / M4-02 | Visitor requests draft exam via `GET /api/exams/:id` | `404 Not Found` |
| TC-03 | M4-02 | Visitor fetches `GET /api/exams?category=State&lang=mr` | `200`, localized Marathi fields with EN fallback |
| TC-04 | M4-03 | Admin adds exam date without `official_link` | `400 Bad Request` |
| TC-05 | M4-03 | Admin reschedules `exam_dates.date` via `PUT /admin/dates/:id` | `200`, old `reminder_log` rows cleared so reminders send again |
| TC-06 | M4-04 | Visitor calls `GET /api/exams/closing-soon?days=7` | `200`, `last_date` entries within 7 days for published exams |
| TC-07 | M4-04 | Visitor calls `GET /api/exams/dates?month=1&year=2025` (past month) | `200`, returns past month's published dates |
| TC-08 | M4-05 | Student calls `POST /:id/follow` and `DELETE /:id/follow` | `200`, follow created/removed (idempotent) |
| TC-09 | M4-05 | Reminder job runs when SMTP is disabled/skipped vs mocked | Skipped email releases `reminder_log` claim (`skippedEmail > 0`, `sentCount: 0`); mocked send logs once and deduplicates 2nd run |
| TC-10 | M4-06 | Student calls `GET /notes/:id/download` for PDF note | `200` with 600s signed URL from `module4-content` |
| TC-11 | M4-06 | Admin deletes note with PDF via `DELETE /admin/notes/:id` | `200`, DB row and Storage PDF both removed |
| TC-12 | M4-07 | Writer submits non-YouTube URL (`vimeo.com`) to `POST /admin/videos` | `400 Bad Request` |
| TC-13 | M4-07 | Writer submits valid `youtu.be/` URL | `201`, `youtube_id` extracted cleanly |
| TC-14 | M4-08 | Writer submits duplicate options (`"Same"`, `"same"`) to `POST /admin/questions` | `400 Bad Request` |
| TC-15 | M4-08 | Writer edits `option_a` or `correct_option` of a question used in a test | `409 Conflict` (non-locked `explanation` edit still returns `200`) |
| TC-16 | M4-09 | Writer uploads `.xlsx` with 1 valid (EN + Marathi) + 1 invalid row | `201`, `{ inserted: 1, failed: [{ row, reason }] }`, Marathi columns preserved |
| TC-17 | M4-09 | Writer uploads `.xlsx` with > 1000 rows or uploads `.xls` | `400 Bad Request` |
| TC-18 | M4-10 | Student starts test (`GET /tests/:id`), autosaves (`PATCH /tests/:id/answers`), resumes | 1st creates attempt (`resumed: false`); resume returns `saved_answers`; no `correct_option`/`explanation` leaked |
| TC-19 | M4-10 | Another student calls `PATCH /tests/:id/answers` with owner's `attempt_id` | `404 Not Found`; owner's saved answers unchanged |
| TC-20 | M4-10 | Attempt expires with saved answers; student submits late or starts another test | Late submit returns `400`; lazy finalizer closes abandoned attempt; saved answers are graded into `results` |
| TC-21 | M4-10 | Student starts `mini` with 9/21 or `daily` with 4/11 vs 10/20 and 5/10 | Out-of-bounds return `400`; valid counts return `200` |
| TC-22 | M4-11 | Level boundaries: `39.9%`, `40%`, `70%`, `70.1%` | `Beginner`, `Intermediate`, `Intermediate`, `Advanced` |
| TC-23 | M4-11 | Student submits duplicate attempt or draft exam test | Duplicate submit → `409`; draft exam test → `404` |
| TC-24 | M4-12 | Other student requests `GET /results/:id` | `403 Forbidden`; owner receives `200` with explanations |
| TC-25 | M4-13 | Mock test with sections & `negative_mark: 0.25` (3 right, 1 wrong) | `score: 2.75`, section field present on questions |
| TC-26 | M4-13 | Admin edits `question_ids` of test with results/open attempts | `409 Conflict` |
| TC-27 | M4-14 | Visitor queries future date on `GET /gk?date=YYYY-MM-DD` | Future GK posts excluded (`date <= today`) |
| TC-28 | M4-14 | Writer posts GK with `<svg/onload=alert(1)>` or `<img src=x/onerror=alert(1)>` | XSS vectors stripped by allow-list sanitizer |
| TC-29 | M4-15 | Student attempts `GET /quiz/today` twice after submitting | 2nd call rejected (`400`) |
| TC-30 | M4-15 | Student accesses future `daily` quiz; admin creates duplicate `quiz_date` | Future daily quiz → `403`; duplicate `quiz_date` → `409` |
| TC-31 | M4-16 | Writer posts blog with `<script>` / `<svg/onload>`; visitor fetches draft blog | XSS stripped; draft returns `404`, published returns `200` |
| TC-32 | M4-16 | Writer uploads blog image > 5 MB; admin deletes blog with image | Oversized image → `400` (`5 MB limit`); delete removes Storage file |
| TC-33 | M4-17 | Student calls `GET /me/dashboard` and `GET /summary` | `200` with `days_left`, recent results, level, summary counts |
| TC-34 | M4-18 | Student calls `GET /api/exams/admin/*` | `403 Forbidden` on every admin GET/POST/PUT/DELETE route |
| TC-35 | M4-19 | Admin calls `GET` list & `/:id` for exams, dates, notes, videos, questions, tests, gk, blogs | `200`, includes drafts and future items (`question_ids` on tests, `image_url` on blogs) |
| TC-36 | M4-19 | Admin deletes exam with linked records, used question, or test with attempts | `409 Conflict` (no cascade delete) |
