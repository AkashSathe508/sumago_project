# Module 4: Spardha Pariksha — API Reference

Base path: `/api/exams`  
Authentication: Supabase Auth JWT in `Authorization: Bearer <token>` (required for Student and Admin endpoints).  
Localization: Pass `?lang=mr` on public/student read endpoints to receive Marathi fields with automatic English fallback.  
Response envelope:
- Success: `{ "success": true, "data": ..., ... }` (paginated lists also include `count`, `total`, `page`, `totalPages`)
- Error: `{ "success": false, "message": "..." }`

---

## 1. Public Endpoints (Visitor)

No authentication required. Only `published` exams/blogs and GK posts with `date <= today (IST)` are returned.

| Method | Path | Query / Params | Response (`200`) | Common Errors |
|---|---|---|---|---|
| `GET` | `/api/exams` | `category`, `q`, `page`, `limit` (max 50), `lang=en\|mr` | Paginated published exams | `400` invalid category |
| `GET` | `/api/exams/categories` | — | `["State","Central","Banking","Railway","Police","Teaching"]` | — |
| `GET` | `/api/exams/dates` | `month` (1–12), `year`, `lang` (supports **past** months when `month`/`year` supplied; defaults to `>= today` when omitted) | Published exam dates sorted ascending | `400` invalid month/year |
| `GET` | `/api/exams/closing-soon` | `days` (default 7, max 90), `lang` | `last_date` entries between `today` and `today + days` | `400` invalid `days` |
| `GET` | `/api/exams/gk` | `date` (`YYYY-MM-DD`, must be `<= today`), `category`, `page`, `limit`, `lang` | Paginated GK posts | `400` invalid date/category |
| `GET` | `/api/exams/blogs` | `page`, `limit`, `lang` | Paginated published blogs with signed `image_url` (3600s) | — |
| `GET` | `/api/exams/blogs/:id` | `id` (UUID), `lang` | Published blog with signed `image_url` | `400` invalid UUID, `404` draft/missing |
| `GET` | `/api/exams/:id` | `id` (UUID), `lang` | Published exam with `dates[]` | `400` invalid UUID, `404` draft/missing |

---

## 2. Student Endpoints (`student`, `admin`)

Returns `401` without a valid Bearer token, `403` for wrong role (`content_writer`, `employee`, etc.).

| Method | Path | Request / Query | Response | Common Errors |
|---|---|---|---|---|
| `POST` | `/api/exams/:id/follow` | `id` (published exam UUID) | `200` `{ following: true, exam_id }` | `404` draft/missing exam |
| `DELETE` | `/api/exams/:id/follow` | `id` (exam UUID) | `200` `{ following: false, removed, exam_id }` | `400` invalid UUID |
| `GET` | `/api/exams/me/dashboard` | `lang` | `200` `{ followed_exams, recent_results, tests_taken, average_percentage, average_level, recommendation }` | — |
| `GET` | `/api/exams/summary` | — | `200` `{ followed_exams, closing_soon, tests_attempted, last_score, level }` | — |
| `GET` | `/api/exams/notes` | `exam_id`, `subject`, `topic`, `page`, `limit`, `lang` | `200` paginated notes for published exams | `400` invalid UUID |
| `GET` | `/api/exams/notes/:id/download` | `id` (note UUID) | `200` `{ signedUrl, note_id, title }` (600s signed URL) | `404` draft/missing/no PDF |
| `GET` | `/api/exams/videos` | `exam_id`, `subject`, `topic`, `page`, `limit`, `lang` | `200` paginated videos for published exams | `400` invalid UUID |
| `GET` | `/api/exams/tests` | `exam_id`, `type` (`mini\|mock\|daily`), `page`, `limit`, `lang` | `200` paginated tests (hides draft exam tests & future daily quizzes; examless tests stay visible) | `400` invalid type/UUID |
| `GET` | `/api/exams/quiz/today` | `lang` | `200` starts or resumes today's IST daily quiz (same shape as `GET /tests/:id`) | `400` already attempted/expired/invalid question count, `404` no quiz today |
| `GET` | `/api/exams/tests/:id` | `id` (test UUID), `lang` | `200` `{ attempt_id, resumed, started_at, expires_at, remaining_seconds, saved_answers, test, total_questions, questions[] }` (excludes `correct_option` and `explanation`). Lazily finalizes any expired open attempts for the user. Requires 10–20 questions for `mini`, 5–10 for `daily`, ≥1 for `mock`. | `400` invalid question count / expired daily, `403` future daily quiz, `404` draft exam test / missing |
| `PATCH` | `/api/exams/tests/:id/answers` | Body: `{ attempt_id?, answers: { [questionId]: "A"\|"B"\|"C"\|"D"\|null } }` | `200` `{ attempt_id, saved_answers, remaining_seconds }` (`null`/empty removes key) | `400` invalid option/question/expired (auto-grades saved answers), `403` future daily quiz, `404` no active attempt for owner, `409` already submitted |
| `POST` | `/api/exams/tests/:id/submit` | Body: `{ attempt_id?, answers: { [questionId]: "A"\|"B"\|"C"\|"D" } }` | `201` `{ result_id, attempt_id, score, correct, wrong, skipped, total, percentage, level, time_taken, recommendation }` | `400` invalid option / expired (grades saved answers), `403` future daily quiz, `404` draft exam test / missing, `409` already submitted |
| `GET` | `/api/exams/results/:id` | `id` (result UUID), `lang` | `200` `{ result, questions[] }` with `correct_option`, `explanation`, `selected_option` | `403` not owner, `404` missing |

---

## 3. Admin / Content Writer Endpoints (`content_writer`, `admin`)

Base prefix: `/api/exams/admin`. Includes **draft** exams/blogs/content and **future** GK posts/daily quizzes.  
Returns `401` without token, `403` for `student` / `employee`.

### Exams & Dates
| Method | Path | Query / Body | Response | Common Errors |
|---|---|---|---|---|
| `GET` | `/admin/exams` | `category`, `status` (`draft\|published`), `q`, `page`, `limit` | `200` paginated exams | `400` invalid filter |
| `GET` | `/admin/exams/:id` | `id` (UUID) | `200` exam + `dates[]` | `404` missing |
| `POST` | `/admin/exams` | `{ name, name_mr?, short_name?, category, conducted_by?, eligibility?, eligibility_mr?, age_limit?, pattern?, pattern_mr?, syllabus?, syllabus_mr?, selection_process?, selection_process_mr?, fees?, official_link?, status? }` | `201` created exam (default `draft`) | `400` validation |
| `PUT` | `/admin/exams/:id` | Partial allowed fields | `200` updated exam | `404` missing |
| `DELETE` | `/admin/exams/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `409` linked follows/dates/notes/videos/questions/tests (unpublish instead) |
| `GET` | `/admin/dates` | `exam_id`, `date_type`, `month`, `year`, `page`, `limit` | `200` paginated dates | `400` invalid filter |
| `GET` | `/admin/dates/:id` | `id` (UUID) | `200` exam date | `404` missing |
| `POST` | `/admin/dates` | `{ exam_id, date_type, date, official_link }` (`official_link` required `http`/`https`) | `201` created date | `400` validation, `404` exam missing |
| `PUT` | `/admin/dates/:id` | Partial allowed fields (changing `date` clears its `reminder_log` rows) | `200` updated date | `404` missing |
| `DELETE` | `/admin/dates/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `404` missing |

### Notes & Videos
| Method | Path | Query / Body | Response | Common Errors |
|---|---|---|---|---|
| `GET` | `/admin/notes` | `exam_id`, `subject`, `topic`, `page`, `limit` | `200` paginated notes (incl. drafts) | — |
| `GET` | `/admin/notes/:id` | `id` (UUID) | `200` note | `404` missing |
| `POST` | `/admin/notes` | `multipart/form-data`: `exam_id`, `title`, `title_mr?`, `subject?`, `topic?`, `content?`, `content_mr?`, `pdf?` (PDF ≤ 10 MB) | `201` created note | `400` invalid file/size |
| `PUT` | `/admin/notes/:id` | Same (partial; replaces old PDF in Storage) | `200` updated note | `404` missing |
| `DELETE` | `/admin/notes/:id` | `id` (UUID) | `200` `{ deleted: true, id }` (removes PDF from `module4-content`) | `404` missing |
| `GET` | `/admin/videos` | `exam_id`, `subject`, `topic`, `page`, `limit` | `200` paginated videos (incl. drafts) | — |
| `GET` | `/admin/videos/:id` | `id` (UUID) | `200` video | `404` missing |
| `POST` | `/admin/videos` | `{ exam_id, title, title_mr?, subject?, topic?, youtube_url }` | `201` video with extracted `youtube_id` | `400` invalid YouTube URL |
| `PUT` | `/admin/videos/:id` | Partial allowed fields | `200` updated video | `404` missing |
| `DELETE` | `/admin/videos/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `404` missing |

### Questions & Excel Upload
| Method | Path | Query / Body | Response | Common Errors |
|---|---|---|---|---|
| `GET` | `/admin/questions` | `exam_id`, `topic`, `difficulty`, `page`, `limit` | `200` paginated questions | `400` invalid difficulty |
| `GET` | `/admin/questions/:id` | `id` (UUID) | `200` question | `404` missing |
| `POST` | `/admin/questions` | `{ exam_id?, topic?, question, question_mr?, option_a..d, option_a_mr..d_mr?, correct_option (A\|B\|C\|D), explanation?, explanation_mr?, difficulty? }` | `201` created question | `400` duplicate options / invalid answer |
| `POST` | `/admin/questions/upload` | `multipart/form-data`: `file` (`.xlsx` only, ≤ 10 MB, max 1000 rows), `exam_id?`. Supports EN + Marathi columns (`question_mr`, `option_a_mr`..`option_d_mr`, `explanation_mr`). | `201` `{ inserted, failed: [{ row, reason }] }` | `400` non-`.xlsx` / empty / >1000 rows |
| `PUT` | `/admin/questions/:id` | Partial allowed fields | `200` updated question | `409` editing options/answer of a question used in a test |
| `DELETE` | `/admin/questions/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `409` question used in a test |

### Tests
| Method | Path | Query / Body | Response | Common Errors |
|---|---|---|---|---|
| `GET` | `/admin/tests` | `exam_id`, `type`, `page`, `limit` | `200` paginated tests (incl. drafts & future daily quizzes) | `400` invalid type |
| `GET` | `/admin/tests/:id` | `id` (UUID) | `200` test with `question_count`, `question_ids[]`, `questions: [{ question_id, section }]` | `404` missing |
| `POST` | `/admin/tests` | `{ exam_id?, title, title_mr?, type (mini\|mock\|daily), minutes, negative_mark?, quiz_date? (required for daily), question_ids? \| questions?: [{ question_id, section? }] }` (admins may save incomplete tests) | `201` created test | `409` duplicate `quiz_date` for `daily` |
| `PUT` | `/admin/tests/:id` | Partial allowed fields | `200` updated test | `409` changing questions when test has results/open attempts, or duplicate daily `quiz_date` |
| `DELETE` | `/admin/tests/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `409` test has results or attempts |

### GK & Blogs
| Method | Path | Query / Body | Response | Common Errors |
|---|---|---|---|---|
| `GET` | `/admin/gk` | `date`, `category`, `page`, `limit` | `200` paginated GK posts (incl. future dates) | `400` invalid date/category |
| `GET` | `/admin/gk/:id` | `id` (UUID) | `200` GK post | `404` missing |
| `POST` | `/admin/gk` | `{ date, category, title, title_mr?, content, content_mr? }` (HTML sanitized via allow-list) | `201` created GK post | `400` empty after sanitization |
| `PUT` | `/admin/gk/:id` | Partial allowed fields | `200` updated GK post | `404` missing |
| `DELETE` | `/admin/gk/:id` | `id` (UUID) | `200` `{ deleted: true, id }` | `404` missing |
| `GET` | `/admin/blogs` | `status`, `q`, `page`, `limit` | `200` paginated blogs (incl. drafts) with signed `image_url` | `400` invalid status |
| `GET` | `/admin/blogs/:id` | `id` (UUID) | `200` blog with signed `image_url` | `404` missing |
| `POST` | `/admin/blogs` | `multipart/form-data`: `title`, `title_mr?`, `content`, `content_mr?`, `status?`, `image?` (JPEG/PNG/WEBP ≤ **5 MB**). HTML sanitized via allow-list. | `201` created blog | `400` > 5 MB (`File size exceeds the 5 MB limit`) |
| `PUT` | `/admin/blogs/:id` | Same (partial; replaces old image in Storage) | `200` updated blog | `404` missing |
| `DELETE` | `/admin/blogs/:id` | `id` (UUID) | `200` `{ deleted: true, id }` (removes image from `module4-content`) | `404` missing |

---

## 4. Common HTTP Status Codes
- `200 OK`, `201 Created`
- `400 Bad Request` — validation error, invalid UUID/date, >5 MB blog / >10 MB Excel/PDF, non-`.xlsx`, >1000 rows, invalid question count, expired attempt
- `401 Unauthorized` — missing or invalid Supabase JWT
- `403 Forbidden` — wrong role, future daily quiz access, viewing another user's result
- `404 Not Found` — missing record, draft exam/blog/note/test accessed by visitor/student, no active attempt for owner
- `409 Conflict` — duplicate submission, duplicate daily `quiz_date`, editing locked test/question, deleting exam/question/test with dependencies
- `500 Internal Server Error` — masked error message
