import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import {
  addDaysToDateStr,
  calculateLevel,
  extractYouTubeId,
  getLevelRecommendation,
  parsePagination,
  sanitizeHtml,
  validateQuestionPayload,
} from "../src/utils/examValidation.js";
import { sendExamReminderEmail, setExamEmailSender } from "../src/utils/examMailer.js";
import {
  assertStudentCanAccessTest,
  assertTestQuestionCountForStudent,
  gradeTestAnswers,
} from "../src/services/examTest.service.js";
import {
  MAX_EXCEL_ROWS,
  mapExcelRowToQuestion,
  parseQuestionsWorkbookBuffer,
} from "../src/services/question.service.js";
import errorHandler from "../src/middleware/error.middleware.js";

test("calculateLevel handles exact boundaries (39.9, 40, 70, 70.1)", () => {
  assert.equal(calculateLevel(39.9), "Beginner");
  assert.equal(calculateLevel(40), "Intermediate");
  assert.equal(calculateLevel(70), "Intermediate");
  assert.equal(calculateLevel(70.1), "Advanced");
  assert.ok(getLevelRecommendation("Beginner").toLowerCase().includes("notes"));
  assert.ok(getLevelRecommendation("Intermediate").toLowerCase().includes("weak"));
  assert.ok(getLevelRecommendation("Advanced").toLowerCase().includes("mock"));
});

test("extractYouTubeId validates watch, youtu.be, and shorts URLs and rejects others", () => {
  assert.equal(
    extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(
    extractYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    "dQw4w9WgXcQ"
  );
  assert.equal(extractYouTubeId("https://vimeo.com/123456789"), null);
  assert.equal(extractYouTubeId("not-a-url"), null);
});

test("validateQuestionPayload rejects duplicate options and invalid correct_option", () => {
  assert.throws(
    () =>
      validateQuestionPayload({
        question: "Capital of Maharashtra?",
        option_a: "Mumbai",
        option_b: "mumbai",
        option_c: "Pune",
        option_d: "Nagpur",
        correct_option: "A",
      }),
    /different/
  );

  assert.throws(
    () =>
      validateQuestionPayload({
        question: "Capital?",
        option_a: "A",
        option_b: "B",
        option_c: "C",
        option_d: "D",
        correct_option: "E",
      }),
    /correct_option/
  );

  assert.doesNotThrow(() =>
    validateQuestionPayload({
      question: "Capital of Maharashtra?",
      option_a: "Mumbai",
      option_b: "Pune",
      option_c: "Nagpur",
      option_d: "Nashik",
      correct_option: "A",
      difficulty: "easy",
    })
  );
});

test("sanitizeHtml strips scripts, iframes, event handlers, and javascript URIs", () => {
  const dirty =
    '<p onclick="alert(1)">Hello</p><script>steal()</script><a href="javascript:void(0)">Link</a>';
  const clean = sanitizeHtml(dirty);
  assert.equal(clean.includes("<script"), false);
  assert.equal(clean.includes("onclick"), false);
  assert.equal(clean.includes("javascript:"), false);
  assert.ok(clean.includes("<p>Hello</p>"));
});

test("parsePagination clamps limit to 50 and page >= 1", () => {
  assert.deepEqual(parsePagination({ page: "0", limit: "200" }), {
    page: 1,
    limit: 50,
    offset: 0,
  });
  assert.deepEqual(parsePagination({ page: "2", limit: "10" }), {
    page: 2,
    limit: 10,
    offset: 10,
  });
});

test("addDaysToDateStr computes exact calendar offsets", () => {
  assert.equal(addDaysToDateStr("2026-12-30", 3), "2027-01-02");
});

test("sanitizeHtml blocks svg/onload and img/onerror XSS vectors", () => {
  const xss =
    '<svg/onload=alert(1)><img src=x/onerror=alert(1)><p>Safe <strong>text</strong></p>';
  const clean = sanitizeHtml(xss);
  assert.equal(clean.includes("<svg"), false);
  assert.equal(clean.includes("onload"), false);
  assert.equal(clean.includes("<img"), false);
  assert.equal(clean.includes("onerror"), false);
  assert.equal(clean, "<p>Safe <strong>text</strong></p>");
});

test("assertStudentCanAccessTest blocks future daily quiz and draft exam tests", () => {
  assert.throws(
    () =>
      assertStudentCanAccessTest(
        { id: "1", type: "daily", quiz_date: "2026-12-31", exam_id: null, exam_status: null },
        "2026-12-30"
      ),
    (err) => err.statusCode === 403
  );

  assert.doesNotThrow(() =>
    assertStudentCanAccessTest(
      { id: "2", type: "daily", quiz_date: "2026-12-30", exam_id: null, exam_status: null },
      "2026-12-30"
    )
  );

  assert.throws(
    () =>
      assertStudentCanAccessTest(
        { id: "3", type: "mini", quiz_date: null, exam_id: "exam-1", exam_status: "draft" },
        "2026-12-30"
      ),
    (err) => err.statusCode === 404
  );

  assert.doesNotThrow(() =>
    assertStudentCanAccessTest(
      { id: "4", type: "mini", quiz_date: null, exam_id: null, exam_status: null },
      "2026-12-30"
    )
  );
});

test("sendExamReminderEmail returns skipped in test mode and supports sender injection", async () => {
  const skippedRes = await sendExamReminderEmail("a@b.com", "Sub", "Body");
  assert.deepEqual(skippedRes, { skipped: true });

  const calls = [];
  setExamEmailSender(async (to, subject, text) => {
    calls.push({ to, subject, text });
    return { messageId: "test-123" };
  });
  try {
    const sent = await sendExamReminderEmail("a@b.com", "Sub", "Body");
    assert.deepEqual(sent, { messageId: "test-123" });
    assert.equal(calls.length, 1);
  } finally {
    setExamEmailSender(null);
  }
});

test("parseQuestionsWorkbookBuffer preserves Marathi fields and enforces 1000-row cap", async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Questions");
  ws.columns = [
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
  ];
  ws.addRow({
    question: "Capital of Maharashtra?",
    question_mr: "महाराष्ट्राची राजधानी कोणती?",
    option_a: "Mumbai",
    option_b: "Pune",
    option_c: "Nagpur",
    option_d: "Nashik",
    option_a_mr: "मुंबई",
    option_b_mr: "पुणे",
    option_c_mr: "नागपूर",
    option_d_mr: "नाशिक",
    correct_option: "a",
    explanation: "Mumbai is the capital.",
    explanation_mr: "मुंबई ही राजधानी आहे.",
  });
  const buf = Buffer.from(await wb.xlsx.writeBuffer());
  const parsed = await parseQuestionsWorkbookBuffer(buf);
  assert.equal(parsed.length, 1);
  const mapped = mapExcelRowToQuestion(parsed[0].data, null);
  assert.equal(mapped.question_mr, "महाराष्ट्राची राजधानी कोणती?");
  assert.equal(mapped.option_a_mr, "मुंबई");
  assert.equal(mapped.option_d_mr, "नाशिक");
  assert.equal(mapped.explanation_mr, "मुंबई ही राजधानी आहे.");
  assert.equal(mapped.correct_option, "A");

  // 1001 rows rejected
  const bigWb = new ExcelJS.Workbook();
  const bigWs = bigWb.addWorksheet("Questions");
  bigWs.addRow(["question", "option_a", "option_b", "option_c", "option_d", "correct_option"]);
  for (let i = 0; i < MAX_EXCEL_ROWS + 1; i += 1) {
    bigWs.addRow([`Q${i}`, "A", "B", "C", "D", "A"]);
  }
  const bigBuf = Buffer.from(await bigWb.xlsx.writeBuffer());
  await assert.rejects(
    () => parseQuestionsWorkbookBuffer(bigBuf),
    (err) => err.statusCode === 400 && /1000/.test(err.message)
  );
});

test("errorHandler reports 5 MB limit when req.uploadMaxSizeMb is 5", () => {
  const err = new Error("File too large");
  err.name = "MulterError";
  err.code = "LIMIT_FILE_SIZE";

  let status;
  let body;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  errorHandler(err, { uploadMaxSizeMb: 5 }, res, () => {});
  assert.equal(status, 400);
  assert.equal(body.message, "File size exceeds the 5 MB limit");

  errorHandler(err, {}, res, () => {});
  assert.equal(status, 400);
  assert.equal(body.message, "File size exceeds the 10 MB limit");
});

test("assertTestQuestionCountForStudent enforces mini 10-20 and daily 5-10 rules", () => {
  assert.throws(() => assertTestQuestionCountForStudent("mini", 9), (e) => e.statusCode === 400);
  assert.throws(() => assertTestQuestionCountForStudent("mini", 21), (e) => e.statusCode === 400);
  assert.doesNotThrow(() => assertTestQuestionCountForStudent("mini", 10));
  assert.doesNotThrow(() => assertTestQuestionCountForStudent("mini", 20));

  assert.throws(() => assertTestQuestionCountForStudent("daily", 4), (e) => e.statusCode === 400);
  assert.throws(() => assertTestQuestionCountForStudent("daily", 11), (e) => e.statusCode === 400);
  assert.doesNotThrow(() => assertTestQuestionCountForStudent("daily", 5));
  assert.doesNotThrow(() => assertTestQuestionCountForStudent("daily", 10));

  assert.throws(() => assertTestQuestionCountForStudent("mock", 0), (e) => e.statusCode === 400);
  assert.doesNotThrow(() => assertTestQuestionCountForStudent("mock", 1));
});

test("gradeTestAnswers supports strict submit grading and lenient expiry grading", () => {
  const questions = [
    { id: "q1", correct_option: "A" },
    { id: "q2", correct_option: "B" },
    { id: "q3", correct_option: "C" },
    { id: "q4", correct_option: "D" },
  ];

  // Strict grading rejects invalid choice
  assert.throws(
    () => gradeTestAnswers(questions, { q1: "Z" }, 0.25, { strict: true }),
    (e) => e.statusCode === 400
  );

  // Lenient expiry grading skips invalid/empty and grades valid saved answers
  const expiryGraded = gradeTestAnswers(
    questions,
    { q1: "a", q2: "C", q3: "Z", q4: "" },
    0.25,
    { strict: false }
  );
  assert.equal(expiryGraded.correct, 1);
  assert.equal(expiryGraded.wrong, 1);
  assert.equal(expiryGraded.skipped, 2);
  assert.equal(expiryGraded.score, 0.75);
  assert.equal(expiryGraded.level, "Beginner");
  assert.deepEqual(expiryGraded.normalizedAnswers, { q1: "A", q2: "C" });

  // Score floors at 0
  const floorGraded = gradeTestAnswers(
    questions,
    { q1: "B", q2: "C" },
    1.0,
    { strict: true }
  );
  assert.equal(floorGraded.score, 0);
});
