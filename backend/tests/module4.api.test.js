process.env.DISABLE_EXAM_EMAILS = "true";
process.env.ENABLE_EXAM_REMINDER_CRON = "false";

import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import ExcelJS from "exceljs";
import app from "../src/app.js";
import pool from "../src/config/db.js";
import supabase from "../src/config/supabase.js";
import { MODULE4_BUCKET } from "../src/services/examContent.service.js";
import { createAttempt } from "../src/models/examTest.model.js";
import { runExamRemindersNow } from "../src/services/examReminder.service.js";
import { setExamEmailSender } from "../src/utils/examMailer.js";
import { addDaysToDateStr, getTodayIST } from "../src/utils/examValidation.js";

let server;
let baseUrl;

const createdUserIds = [];
const createdExamIds = [];
const createdQuestionIds = [];
const createdTestIds = [];
const createdGkIds = [];
const createdBlogIds = [];
const uploadedStoragePaths = [];

const tokens = {};
const users = {};

const createTestUser = async (tag, role) => {
  const email = `m4test_${tag}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
  const password = "M4TestPassword!123";

  const { data: created, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: `m4test_${tag}` },
  });
  if (error) throw error;

  const userId = created.user.id;
  createdUserIds.push(userId);

  await pool.query(
    `INSERT INTO public.profiles (id, full_name, email, role)
     VALUES ($1::UUID, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, full_name = EXCLUDED.full_name;`,
    [userId, `m4test_${tag}`, email, role]
  );

  // Use a separate client for signInWithPassword so the server singleton keeps service_role auth
  const authClient = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
  const { data: signInData, error: signInErr } =
    await authClient.auth.signInWithPassword({ email, password });
  if (signInErr) throw signInErr;

  users[tag] = { id: userId, email, role };
  tokens[tag] = signInData.session.access_token;
};

const api = async (path, { method = "GET", token = null, body = null } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: payload,
  });
  const json = await res.json();
  return { status: res.status, json };
};

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  await createTestUser("student", "student");
  await createTestUser("other_student", "student");
  await createTestUser("writer", "content_writer");
  await createTestUser("employee", "employee");
});

after(async () => {
  const runCleanupStep = async (label, fn) => {
    try {
      await fn();
    } catch (err) {
      console.error(`[m4test cleanup] ${label} failed:`, err.message);
    }
  };

  try {
    if (uploadedStoragePaths.length > 0) {
      await runCleanupStep("storage.remove", () =>
        supabase.storage.from(MODULE4_BUCKET).remove(uploadedStoragePaths)
      );
    }
    if (createdTestIds.length > 0) {
      await runCleanupStep("delete tests", () =>
        pool.query(`DELETE FROM public.tests WHERE id = ANY($1::UUID[]);`, [
          createdTestIds,
        ])
      );
    }
    if (createdQuestionIds.length > 0) {
      await runCleanupStep("delete questions", () =>
        pool.query(`DELETE FROM public.questions WHERE id = ANY($1::UUID[]);`, [
          createdQuestionIds,
        ])
      );
    }
    if (createdExamIds.length > 0) {
      await runCleanupStep("delete exams", () =>
        pool.query(`DELETE FROM public.exams WHERE id = ANY($1::UUID[]);`, [
          createdExamIds,
        ])
      );
    }
    if (createdGkIds.length > 0) {
      await runCleanupStep("delete gk_posts", () =>
        pool.query(`DELETE FROM public.gk_posts WHERE id = ANY($1::UUID[]);`, [
          createdGkIds,
        ])
      );
    }
    if (createdBlogIds.length > 0) {
      await runCleanupStep("delete blogs", () =>
        pool.query(`DELETE FROM public.blogs WHERE id = ANY($1::UUID[]);`, [
          createdBlogIds,
        ])
      );
    }
    if (createdUserIds.length > 0) {
      await runCleanupStep("delete profiles", () =>
        pool.query(`DELETE FROM public.profiles WHERE id = ANY($1::UUID[]);`, [
          createdUserIds,
        ])
      );
      for (const uid of createdUserIds) {
        await runCleanupStep(`delete auth user ${uid}`, () =>
          supabase.auth.admin.deleteUser(uid)
        );
      }
    }
  } finally {
    if (server) {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
});

test("Baseline: /api/health works and Module 3 /api/helpdesk enforces auth & roles", async () => {
  const health = await api("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.json.success, true);

  const noAuth = await api("/api/helpdesk/projects");
  assert.equal(noAuth.status, 401);

  const studentBlocked = await api("/api/helpdesk/projects", {
    token: tokens.student,
  });
  assert.equal(studentBlocked.status, 403);
});

test("M4-01, M4-02, M4-18, M4-19: Exam CRUD, draft hiding, Marathi lang, and role denial", async () => {
  // Role denial: student and employee cannot access /admin
  const studentAdminRes = await api("/api/exams/admin/exams", {
    method: "POST",
    token: tokens.student,
    body: { name: "m4test_blocked", category: "State" },
  });
  assert.equal(studentAdminRes.status, 403);

  const empAdminRes = await api("/api/exams/admin/exams", {
    method: "POST",
    token: tokens.employee,
    body: { name: "m4test_blocked", category: "State" },
  });
  assert.equal(empAdminRes.status, 403);

  // Content writer creates a draft exam
  const createRes = await api("/api/exams/admin/exams", {
    method: "POST",
    token: tokens.writer,
    body: {
      name: "m4test_MPSC_State",
      name_mr: "m4test_मराठी_परीक्षा",
      short_name: "m4test_MPSC",
      category: "State",
      conducted_by: "MPSC",
      eligibility: "Graduate",
      fees: "Rs. 544",
      official_link: "https://mpsc.gov.in",
      status: "draft",
    },
  });
  assert.equal(createRes.status, 201);
  const examId = createRes.json.data.id;
  createdExamIds.push(examId);

  // Draft exam is hidden on public GET /:id and GET /
  const draftPublic = await api(`/api/exams/${examId}`);
  assert.equal(draftPublic.status, 404);

  // Publish exam
  const publishRes = await api(`/api/exams/admin/exams/${examId}`, {
    method: "PUT",
    token: tokens.writer,
    body: { status: "published" },
  });
  assert.equal(publishRes.status, 200);

  // Public filter + Marathi lang
  const listRes = await api("/api/exams?category=State&q=m4test_MPSC&lang=mr");
  assert.equal(listRes.status, 200);
  assert.equal(listRes.json.data.length, 1);
  assert.equal(listRes.json.data[0].name, "m4test_मराठी_परीक्षा");

  const catRes = await api("/api/exams/categories");
  assert.equal(catRes.status, 200);
  assert.equal(catRes.json.data.length, 6);
});

test("M4-03, M4-04, M4-05, M4-17: Dates, closing-soon, follow/unfollow, dashboard, summary, and reminder dedup", async () => {
  const examId = createdExamIds[0];
  const today = getTodayIST();
  const plus3 = addDaysToDateStr(today, 3);
  const plus1 = addDaysToDateStr(today, 1);

  // Validation: official_link is required on exam_dates
  const missingLink = await api("/api/exams/admin/dates", {
    method: "POST",
    token: tokens.writer,
    body: { exam_id: examId, date_type: "last_date", date: plus3 },
  });
  assert.equal(missingLink.status, 400);

  const d1 = await api("/api/exams/admin/dates", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      date_type: "last_date",
      date: plus3,
      official_link: "https://mpsc.gov.in/apply",
    },
  });
  assert.equal(d1.status, 201);

  const d2 = await api("/api/exams/admin/dates", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      date_type: "exam",
      date: plus1,
      official_link: "https://mpsc.gov.in/exam",
    },
  });
  assert.equal(d2.status, 201);

  // Public closing-soon & calendar
  const closingRes = await api("/api/exams/closing-soon?days=7");
  assert.equal(closingRes.status, 200);
  assert.ok(closingRes.json.data.some((row) => row.exam_id === examId));

  const month = Number(plus3.slice(5, 7));
  const year = Number(plus3.slice(0, 4));
  const calRes = await api(`/api/exams/dates?month=${month}&year=${year}`);
  assert.equal(calRes.status, 200);
  assert.ok(calRes.json.data.some((row) => row.exam_id === examId));

  // Employee cannot follow (public read only per Section 5)
  const empFollow = await api(`/api/exams/${examId}/follow`, {
    method: "POST",
    token: tokens.employee,
  });
  assert.equal(empFollow.status, 403);

  // Student follows exam
  const followRes = await api(`/api/exams/${examId}/follow`, {
    method: "POST",
    token: tokens.student,
  });
  assert.equal(followRes.status, 200);
  assert.equal(followRes.json.data.following, true);

  // Dashboard & summary
  const dashRes = await api("/api/exams/me/dashboard", { token: tokens.student });
  assert.equal(dashRes.status, 200);
  assert.equal(dashRes.json.data.followed_exams.length, 1);
  assert.equal(dashRes.json.data.followed_exams[0].days_left, 1);

  const sumRes = await api("/api/exams/summary", { token: tokens.student });
  assert.equal(sumRes.status, 200);
  assert.equal(sumRes.json.data.followed_exams, 1);

  const reminderScope = {
    examDateIds: [d1.json.data.id, d2.json.data.id],
    userIds: [users.student.id],
  };

  // Skipped emails must release reminder_log claims and NOT count as sent
  const remSkipped = await runExamRemindersNow(today, reminderScope);
  assert.equal(remSkipped.sentCount, 0);
  assert.equal(remSkipped.skippedEmail, 2);

  // Reminder job sends once and deduplicates via reminder_log (scoped to test rows only)
  const sentEmails = [];
  setExamEmailSender(async (to, subject) => {
    sentEmails.push({ to, subject });
    return { messageId: `mock-${sentEmails.length}` };
  });
  try {
    const rem1 = await runExamRemindersNow(today, reminderScope);
    assert.equal(rem1.sentCount, 2);
    const rem2 = await runExamRemindersNow(today, reminderScope);
    assert.equal(rem2.sentCount, 0);

    // Item 4: rescheduling exam_dates.date clears its reminder_log rows
    const rescheduledDate = addDaysToDateStr(today, 3);
    const rescheduleRes = await api(`/api/exams/admin/dates/${d2.json.data.id}`, {
      method: "PUT",
      token: tokens.writer,
      body: { date: rescheduledDate },
    });
    assert.equal(rescheduleRes.status, 200);

    const logAfterReschedule = await pool.query(
      `SELECT COUNT(*)::int AS cnt FROM public.reminder_log WHERE exam_date_id = $1::UUID;`,
      [d2.json.data.id]
    );
    assert.equal(logAfterReschedule.rows[0].cnt, 0);

    const remAfterReschedule = await runExamRemindersNow(today, reminderScope);
    assert.equal(remAfterReschedule.sentCount, 1);
  } finally {
    setExamEmailSender(null);
  }

  // Unfollow
  const unfollowRes = await api(`/api/exams/${examId}/follow`, {
    method: "DELETE",
    token: tokens.student,
  });
  assert.equal(unfollowRes.status, 200);
  assert.equal(unfollowRes.json.data.following, false);
});

test("M4-06, M4-07, M4-14, M4-16: Notes PDF signed URL, YouTube videos, GK, and sanitized Blogs", async () => {
  const examId = createdExamIds[0];

  // Upload PDF note
  const noteForm = new FormData();
  noteForm.append("exam_id", examId);
  noteForm.append("subject", "Polity");
  noteForm.append("topic", "m4test_Preamble");
  noteForm.append("title", "m4test_Note");
  noteForm.append("content", "<p>Read online</p><script>bad()</script>");
  noteForm.append(
    "pdf",
    new Blob([Buffer.from("%PDF-1.4\n%m4test\n")], { type: "application/pdf" }),
    "m4test_sample.pdf"
  );

  const noteCreate = await api("/api/exams/admin/notes", {
    method: "POST",
    token: tokens.writer,
    body: noteForm,
  });
  assert.equal(noteCreate.status, 201);
  assert.equal(noteCreate.json.data.content.includes("<script"), false);
  const noteId = noteCreate.json.data.id;
  if (noteCreate.json.data.pdf_path) {
    uploadedStoragePaths.push(noteCreate.json.data.pdf_path);
  }

  // Student fetches notes and gets signed download URL
  const notesList = await api("/api/exams/notes?topic=m4test_Preamble", {
    token: tokens.student,
  });
  assert.equal(notesList.status, 200);
  assert.equal(notesList.json.data.length, 1);

  const signedRes = await api(`/api/exams/notes/${noteId}/download`, {
    token: tokens.student,
  });
  assert.equal(signedRes.status, 200);
  assert.ok(signedRes.json.data.signedUrl.startsWith("https://"));

  // Video: reject non-YouTube URL, accept valid YouTube URL
  const badVid = await api("/api/exams/admin/videos", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      title: "m4test_bad_vid",
      youtube_url: "https://vimeo.com/99999",
    },
  });
  assert.equal(badVid.status, 400);

  const goodVid = await api("/api/exams/admin/videos", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      subject: "Polity",
      topic: "m4test_Preamble",
      title: "m4test_Good_Video",
      youtube_url: "https://youtu.be/dQw4w9WgXcQ",
    },
  });
  assert.equal(goodVid.status, 201);
  assert.equal(goodVid.json.data.youtube_id, "dQw4w9WgXcQ");

  // GK posts: today visible, future hidden
  const today = getTodayIST();
  const futureDate = addDaysToDateStr(today, 2);

  const gkToday = await api("/api/exams/admin/gk", {
    method: "POST",
    token: tokens.writer,
    body: {
      date: today,
      category: "national",
      title: "m4test_GK_Today",
      content: "GK today content",
    },
  });
  assert.equal(gkToday.status, 201);
  createdGkIds.push(gkToday.json.data.id);

  const gkFuture = await api("/api/exams/admin/gk", {
    method: "POST",
    token: tokens.writer,
    body: {
      date: futureDate,
      category: "science",
      title: "m4test_GK_Future",
      content: "Future GK",
    },
  });
  assert.equal(gkFuture.status, 201);
  createdGkIds.push(gkFuture.json.data.id);

  const gkPublicFuture = await api(`/api/exams/gk?date=${futureDate}`);
  assert.equal(gkPublicFuture.status, 200);
  assert.equal(
    gkPublicFuture.json.data.some((g) => g.title === "m4test_GK_Future"),
    false
  );

  // Blogs: script stripped, draft hidden, published visible
  const draftBlog = await api("/api/exams/admin/blogs", {
    method: "POST",
    token: tokens.writer,
    body: {
      title: "m4test_Draft_Blog",
      content: "<p>Draft</p><script>xss()</script>",
      status: "draft",
    },
  });
  assert.equal(draftBlog.status, 201);
  assert.equal(draftBlog.json.data.content.includes("<script"), false);
  createdBlogIds.push(draftBlog.json.data.id);

  const draftBlogView = await api(`/api/exams/blogs/${draftBlog.json.data.id}`);
  assert.equal(draftBlogView.status, 404);

  const pubBlog = await api(`/api/exams/admin/blogs/${draftBlog.json.data.id}`, {
    method: "PUT",
    token: tokens.writer,
    body: { status: "published" },
  });
  assert.equal(pubBlog.status, 200);

  const pubBlogView = await api(`/api/exams/blogs/${draftBlog.json.data.id}`);
  assert.equal(pubBlogView.status, 200);
});

test("M4-08..13, M4-15: Questions, Excel upload, Tests, Server timer/expiry, Scoring, Privacy, Daily Quiz", async () => {
  const examId = createdExamIds[0];

  // Duplicate options rejected
  const dupQ = await api("/api/exams/admin/questions", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      question: "m4test_Dup?",
      option_a: "Same",
      option_b: "same",
      option_c: "C",
      option_d: "D",
      correct_option: "A",
    },
  });
  assert.equal(dupQ.status, 400);

  // Create 5 valid questions
  for (let i = 1; i <= 5; i += 1) {
    const qRes = await api("/api/exams/admin/questions", {
      method: "POST",
      token: tokens.writer,
      body: {
        exam_id: examId,
        topic: "m4test_Topic",
        question: `m4test_Q${i}?`,
        option_a: "OptA",
        option_b: "OptB",
        option_c: "OptC",
        option_d: "OptD",
        correct_option: "A",
        explanation: `m4test_Exp_${i}`,
        difficulty: "easy",
      },
    });
    assert.equal(qRes.status, 201);
    createdQuestionIds.push(qRes.json.data.id);
  }

  // M4-09 Excel upload: 1 valid row (with Marathi) + 1 invalid duplicate-option row
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Questions");
  sheet.columns = [
    { header: "question", key: "question" },
    { header: "question_mr", key: "question_mr" },
    { header: "option_a", key: "option_a" },
    { header: "option_b", key: "option_b" },
    { header: "option_c", key: "option_c" },
    { header: "option_d", key: "option_d" },
    { header: "option_a_mr", key: "option_a_mr" },
    { header: "option_b_mr", key: "option_b_mr" },
    { header: "option_c_mr", key: "option_c_mr" },
    { header: "option_d_mr", key: "option_d_mr" },
    { header: "correct_option", key: "correct_option" },
    { header: "explanation", key: "explanation" },
    { header: "explanation_mr", key: "explanation_mr" },
    { header: "topic", key: "topic" },
    { header: "difficulty", key: "difficulty" },
  ];
  sheet.addRow({
    question: "m4test_Excel_Valid?",
    question_mr: "m4test_मराठी प्रश्न?",
    option_a: "Alpha",
    option_b: "Beta",
    option_c: "Gamma",
    option_d: "Delta",
    option_a_mr: "अल्फा",
    option_b_mr: "बीटा",
    option_c_mr: "गॅमा",
    option_d_mr: "डेल्टा",
    correct_option: "B",
    explanation: "Excel explanation",
    explanation_mr: "मराठी स्पष्टीकरण",
    topic: "m4test_Topic",
    difficulty: "medium",
  });
  sheet.addRow({
    question: "m4test_Excel_Invalid?",
    option_a: "Dup",
    option_b: "dup",
    option_c: "Gamma",
    option_d: "Delta",
    correct_option: "A",
    topic: "m4test_Topic",
    difficulty: "easy",
  });
  const excelBuf = Buffer.from(await workbook.xlsx.writeBuffer());

  const excelForm = new FormData();
  excelForm.append("exam_id", examId);
  excelForm.append(
    "file",
    new Blob([excelBuf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    "questions.xlsx"
  );

  const excelRes = await api("/api/exams/admin/questions/upload", {
    method: "POST",
    token: tokens.writer,
    body: excelForm,
  });
  assert.equal(excelRes.status, 201);
  assert.equal(excelRes.json.data.inserted, 1);
  assert.equal(excelRes.json.data.failed.length, 1);

  const uploadedQ = await pool.query(
    `SELECT id FROM public.questions WHERE exam_id = $1::UUID AND question = 'm4test_Excel_Valid?';`,
    [examId]
  );
  for (const row of uploadedQ.rows) {
    createdQuestionIds.push(row.id);
  }

  // Create mock test with sections & negative marking (0.25)
  const mockRes = await api("/api/exams/admin/tests", {
    method: "POST",
    token: tokens.writer,
    body: {
      exam_id: examId,
      title: "m4test_Mock_Test",
      type: "mock",
      minutes: 10,
      negative_mark: 0.25,
      questions: createdQuestionIds.slice(0, 4).map((id, idx) => ({
        question_id: id,
        section: idx < 2 ? "Polity" : "Aptitude",
      })),
    },
  });
  assert.equal(mockRes.status, 201);
  const mockTestId = mockRes.json.data.id;
  createdTestIds.push(mockTestId);

  // Start & resume test -> no correct_option or explanation leaked
  const start1 = await api(`/api/exams/tests/${mockTestId}`, { token: tokens.student });
  assert.equal(start1.status, 200);
  assert.equal(start1.json.data.resumed, false);
  const attemptId = start1.json.data.attempt_id;
  assert.equal("correct_option" in start1.json.data.questions[0], false);
  assert.equal("explanation" in start1.json.data.questions[0], false);

  const resume1 = await api(`/api/exams/tests/${mockTestId}`, { token: tokens.student });
  assert.equal(resume1.status, 200);
  assert.equal(resume1.json.data.resumed, true);
  assert.equal(resume1.json.data.attempt_id, attemptId);

  // Submit: 3 correct, 1 wrong (-0.25) => score 2.75, 75% => Advanced
  const answers = {
    [createdQuestionIds[0]]: "A",
    [createdQuestionIds[1]]: "A",
    [createdQuestionIds[2]]: "A",
    [createdQuestionIds[3]]: "B",
  };
  const submitRes = await api(`/api/exams/tests/${mockTestId}/submit`, {
    method: "POST",
    token: tokens.student,
    body: { attempt_id: attemptId, answers },
  });
  assert.equal(submitRes.status, 201);
  assert.equal(submitRes.json.data.score, 2.75);
  assert.equal(submitRes.json.data.correct, 3);
  assert.equal(submitRes.json.data.wrong, 1);
  assert.equal(submitRes.json.data.level, "Advanced");
  const resultId = submitRes.json.data.result_id;

  // Duplicate submission for same attempt blocked (409)
  const dupSubmit = await api(`/api/exams/tests/${mockTestId}/submit`, {
    method: "POST",
    token: tokens.student,
    body: { attempt_id: attemptId, answers },
  });
  assert.equal(dupSubmit.status, 409);

  // Result privacy: owner 200 with explanations, other student 403
  const ownerResult = await api(`/api/exams/results/${resultId}`, {
    token: tokens.student,
  });
  assert.equal(ownerResult.status, 200);
  assert.ok(ownerResult.json.data.questions[0].correct_option);
  assert.ok(ownerResult.json.data.questions[0].explanation);

  const otherResult = await api(`/api/exams/results/${resultId}`, {
    token: tokens.other_student,
  });
  assert.equal(otherResult.status, 403);

  // Item 7: Editing questions of a test with results returns 409
  const lockTestQ = await api(`/api/exams/admin/tests/${mockTestId}`, {
    method: "PUT",
    token: tokens.writer,
    body: { question_ids: createdQuestionIds.slice(0, 2) },
  });
  assert.equal(lockTestQ.status, 409);

  // Item 7: Editing options or correct_option of a question used in a test returns 409
  const lockQAnswer = await api(`/api/exams/admin/questions/${createdQuestionIds[0]}`, {
    method: "PUT",
    token: tokens.writer,
    body: { correct_option: "B" },
  });
  assert.equal(lockQAnswer.status, 409);

  const lockQOption = await api(`/api/exams/admin/questions/${createdQuestionIds[0]}`, {
    method: "PUT",
    token: tokens.writer,
    body: { option_a: "ChangedOption" },
  });
  assert.equal(lockQOption.status, 409);

  // Non-locked field (explanation) remains editable
  const editExplanation = await api(`/api/exams/admin/questions/${createdQuestionIds[0]}`, {
    method: "PUT",
    token: tokens.writer,
    body: { explanation: "Updated explanation text" },
  });
  assert.equal(editExplanation.status, 200);

  // Item 8: Duplicate open attempt handled cleanly via uq_test_attempts_open
  const open1 = await createAttempt(mockTestId, users.student.id, 10);
  const open2 = await createAttempt(mockTestId, users.student.id, 10);
  assert.equal(open2.id, open1.id);
  const openCountRes = await pool.query(
    `SELECT COUNT(*)::int AS cnt FROM public.test_attempts WHERE test_id = $1::UUID AND user_id = $2::UUID AND submitted_at IS NULL;`,
    [mockTestId, users.student.id]
  );
  assert.equal(openCountRes.rows[0].cnt, 1);

  // Timer expiry & auto-finalisation
  const startExpired = await api(`/api/exams/tests/${mockTestId}`, {
    token: tokens.student,
  });
  assert.equal(startExpired.status, 200);
  const expiredAttemptId = startExpired.json.data.attempt_id;

  await pool.query(
    `UPDATE public.test_attempts SET expires_at = NOW() - INTERVAL '2 minutes' WHERE id = $1::UUID;`,
    [expiredAttemptId]
  );

  const lateSubmit = await api(`/api/exams/tests/${mockTestId}/submit`, {
    method: "POST",
    token: tokens.student,
    body: { attempt_id: expiredAttemptId, answers },
  });
  assert.equal(lateSubmit.status, 400);

  const checkFinalized = await pool.query(
    `SELECT submitted_at FROM public.test_attempts WHERE id = $1::UUID;`,
    [expiredAttemptId]
  );
  assert.ok(checkFinalized.rows[0].submitted_at);

  // M4-15 Daily Quiz: one attempt per day (check for existing quiz_date to avoid clashing)
  const today = getTodayIST();
  const existingTodayDaily = await pool.query(
    `SELECT id FROM public.tests WHERE type = 'daily' AND quiz_date = $1::DATE LIMIT 1;`,
    [today]
  );
  if (existingTodayDaily.rowCount === 0) {
    const dailyRes = await api("/api/exams/admin/tests", {
      method: "POST",
      token: tokens.writer,
      body: {
        exam_id: examId,
        title: "m4test_Daily_Quiz",
        type: "daily",
        minutes: 5,
        quiz_date: today,
        question_ids: createdQuestionIds.slice(0, 2),
      },
    });
    assert.equal(dailyRes.status, 201);
    createdTestIds.push(dailyRes.json.data.id);

    // Item 8: Duplicate daily quiz for same quiz_date returns 409 (no 500)
    const dupDailyRes = await api("/api/exams/admin/tests", {
      method: "POST",
      token: tokens.writer,
      body: {
        exam_id: examId,
        title: "m4test_Daily_Quiz_Dup",
        type: "daily",
        minutes: 5,
        quiz_date: today,
        question_ids: createdQuestionIds.slice(0, 2),
      },
    });
    assert.equal(dupDailyRes.status, 409);

    const startDaily = await api("/api/exams/quiz/today", { token: tokens.student });
    assert.equal(startDaily.status, 200);

    const submitDaily = await api(`/api/exams/tests/${dailyRes.json.data.id}/submit`, {
      method: "POST",
      token: tokens.student,
      body: {
        attempt_id: startDaily.json.data.attempt_id,
        answers: { [createdQuestionIds[0]]: "A" },
      },
    });
    assert.equal(submitDaily.status, 201);

    const retryDaily = await api("/api/exams/quiz/today", { token: tokens.student });
    assert.equal(retryDaily.status, 400);
  } else {
    // Still test item 8 duplicate daily quiz 409 against the existing date without touching it
    const dupDailyRes = await api("/api/exams/admin/tests", {
      method: "POST",
      token: tokens.writer,
      body: {
        exam_id: examId,
        title: "m4test_Daily_Quiz_Dup",
        type: "daily",
        minutes: 5,
        quiz_date: today,
        question_ids: createdQuestionIds.slice(0, 2),
      },
    });
    assert.equal(dupDailyRes.status, 409);
  }
});
