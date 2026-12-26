# Module 4: Spardha Pariksha — Test Cases

| ID | Feature | Scenario | Expected Result |
| --- | --- | --- | --- |
| TC-01 | M4-01 | Visitor filters `GET /api/exams?category=State&q=MPSC` | `200`, only `published` matching exams |
| TC-02 | M4-01 / M4-02 | Visitor requests draft exam via `GET /api/exams/:id` | `404 Not Found` |
| TC-03 | M4-03 | Admin adds exam date without `official_link` | `400 Bad Request` |
| TC-04 | M4-04 | Visitor calls `GET /api/exams/closing-soon?days=7` and `/dates?month=&year=` | `200`, sorted dates for published exams |
| TC-05 | M4-05 | Student calls `POST /:id/follow` and `DELETE /:id/follow` | `200`, follow created/removed |
| TC-06 | M4-05 | Daily cron `runExamRemindersNow()` runs twice for same date | 1st run sends & logs in `reminder_log`; 2nd run skips (`sentCount: 0`) |
| TC-07 | M4-06 | Student calls `GET /notes/:id/download` for PDF note | `200` with 600s signed URL from `module4-content` |
| TC-08 | M4-07 | Writer submits non-YouTube URL (`vimeo.com`) to `POST /admin/videos` | `400 Bad Request` |
| TC-09 | M4-08 | Writer submits duplicate options (`"Same"`, `"same"`) to `POST /admin/questions` | `400 Bad Request` |
| TC-10 | M4-09 | Writer uploads Excel with 1 valid + 1 invalid row | `201`, `{ inserted: 1, failed: [{ row, reason }] }` |
| TC-11 | M4-10 | Student starts test (`GET /tests/:id`) and calls again before expiry | 1st creates attempt (`resumed: false`), 2nd resumes same `attempt_id`; no `correct_option`/`explanation` |
| TC-12 | M4-10 | Student submits after `expires_at + 30s` grace | `400`, late answers rejected & attempt finalized |
| TC-13 | M4-11 | Level boundaries: `39.9%`, `40%`, `70%`, `70.1%` | `Beginner`, `Intermediate`, `Intermediate`, `Advanced` |
| TC-14 | M4-12 | Other student requests `GET /results/:id` | `403 Forbidden`; owner receives `200` with explanations |
| TC-15 | M4-13 | Mock test with sections & `negative_mark: 0.25` (3 right, 1 wrong) | `score: 2.75`, section field present on questions |
| TC-16 | M4-14 | Visitor queries future date on `GET /gk?date=YYYY-MM-DD` | Future GK posts excluded (`date <= today`) |
| TC-17 | M4-15 | Student attempts `GET /quiz/today` twice after submitting | 2nd call rejected (`400`) |
| TC-18 | M4-16 | Writer posts blog with `<script>` tag; visitor fetches draft blog | `<script>` stripped; draft returns `404`, published returns `200` |
| TC-19 | M4-17 | Student calls `GET /me/dashboard` and `GET /summary` | `200` with `days_left`, recent results, level, summary counts |
| TC-20 | RBAC | Student or Employee calls `/admin/*`; Employee calls `/follow` or `/tests` | `403 Forbidden`; Module 3 `/api/helpdesk` returns `401` without token |
