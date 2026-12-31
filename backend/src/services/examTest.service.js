import {
  assertValidUUID,
  createHttpError,
  parseStrictDate,
  validateAllowedFields,
} from "../utils/validation.js";
import {
  QUESTION_OPTIONS,
  TEST_TYPES,
  assertNonEmptyString,
  calculateLevel,
  getLevelRecommendation,
  getTodayIST,
  parsePagination,
  parsePositiveInt,
  resolveLang,
} from "../utils/examValidation.js";
import { findExamByIdAnyStatus } from "../models/exam.model.js";
import { findExistingQuestionIds } from "../models/question.model.js";
import {
  createAttempt,
  deleteTestById,
  finalizeAttemptAndSaveResult,
  findAttemptById,
  findDailyTestByDate,
  findExpiredOpenAttempts,
  findLatestAttempt,
  findOpenAttempt,
  findResultById,
  findSafeTestQuestions,
  findSubmittedResultForTestAndUser,
  findTestById,
  findTestQuestionsForGrading,
  findTestQuestionsLinks,
  findTests,
  hasTestResultsOrAnyAttempts,
  hasTestResultsOrOpenAttempts,
  insertTestWithQuestions,
  saveAttemptAnswers,
  updateTestWithQuestions,
} from "../models/examTest.model.js";

const GRACE_SECONDS = 30;

export const assertTestQuestionCountForStudent = (testType, questionCount) => {
  if (testType === "mini" && (questionCount < 10 || questionCount > 20)) {
    throw createHttpError(400, "Mini test must have between 10 and 20 questions");
  }
  if (testType === "daily" && (questionCount < 5 || questionCount > 10)) {
    throw createHttpError(400, "Daily quiz must have between 5 and 10 questions");
  }
  if (questionCount < 1) {
    throw createHttpError(400, "This test has no questions yet");
  }
};

export const gradeTestAnswers = (
  questions,
  rawAnswers,
  negativeMark = 0,
  { strict = true } = {}
) => {
  const input =
    rawAnswers && typeof rawAnswers === "object" && !Array.isArray(rawAnswers)
      ? rawAnswers
      : {};
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let rawScore = 0;
  const normalizedAnswers = {};

  for (const q of questions) {
    const rawChoice = input[q.id];
    if (rawChoice === undefined || rawChoice === null || String(rawChoice).trim() === "") {
      skipped += 1;
      continue;
    }

    const choice = String(rawChoice).trim().toUpperCase();
    if (!QUESTION_OPTIONS.includes(choice)) {
      if (strict) {
        throw createHttpError(
          400,
          `Invalid option "${rawChoice}" for question ${q.id}. Allowed: A, B, C, D`
        );
      }
      skipped += 1;
      continue;
    }

    normalizedAnswers[q.id] = choice;
    if (choice === q.correct_option) {
      correct += 1;
      rawScore += 1;
    } else {
      wrong += 1;
      rawScore -= Number(negativeMark || 0);
    }
  }

  const total = questions.length;
  const score = Math.max(0, Number(rawScore.toFixed(2)));
  const percentage = total > 0 ? Number(((correct / total) * 100).toFixed(2)) : 0;
  const level = calculateLevel(percentage);

  return { score, correct, wrong, skipped, total, percentage, level, normalizedAnswers };
};

const finalizeExpiredAttemptWithSavedAnswers = async (attempt, test) => {
  const questions = await findTestQuestionsForGrading(test.id);
  const graded = gradeTestAnswers(questions, attempt.answers || {}, test.negative_mark, {
    strict: false,
  });
  return finalizeAttemptAndSaveResult({
    attemptId: attempt.id,
    testId: test.id,
    userId: attempt.user_id,
    score: graded.score,
    correct: graded.correct,
    wrong: graded.wrong,
    timeTaken: test.minutes * 60,
    level: graded.level,
    answers: graded.normalizedAnswers,
  });
};

export const finalizeExpiredAttempts = async ({ userId = null } = {}) => {
  const expired = await findExpiredOpenAttempts({ userId, graceSeconds: GRACE_SECONDS });
  let finalizedCount = 0;

  for (const row of expired) {
    const saved = await finalizeExpiredAttemptWithSavedAnswers(row, {
      id: row.test_id,
      minutes: row.minutes,
      negative_mark: row.negative_mark,
    });
    if (!saved.alreadySubmitted) finalizedCount += 1;
  }

  return { checked: expired.length, finalizedCount };
};

export const assertStudentCanAccessTest = (test, today = getTodayIST()) => {
  if (!test) {
    throw createHttpError(404, "Test not found");
  }
  if (test.exam_id && test.exam_status !== "published") {
    throw createHttpError(404, "Test not found");
  }
  if (test.type === "daily" && test.quiz_date && test.quiz_date > today) {
    throw createHttpError(403, "This daily quiz is not available yet");
  }
};

const shuffleArray = (items) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const localizeSafeQuestion = (q, lang) => {
  const base = {
    id: q.id,
    exam_id: q.exam_id,
    topic: q.topic,
    section: q.section || null,
    question: lang === "mr" ? q.question_mr || q.question : q.question,
    option_a: lang === "mr" ? q.option_a_mr || q.option_a : q.option_a,
    option_b: lang === "mr" ? q.option_b_mr || q.option_b : q.option_b,
    option_c: lang === "mr" ? q.option_c_mr || q.option_c : q.option_c,
    option_d: lang === "mr" ? q.option_d_mr || q.option_d : q.option_d,
    difficulty: q.difficulty,
  };
  return base;
};

const normalizeTestQuestionsInput = async (body) => {
  if (body.questions !== undefined) {
    if (!Array.isArray(body.questions)) {
      throw createHttpError(400, "questions must be an array of { question_id, section }");
    }
    const items = [];
    const seen = new Set();
    for (const entry of body.questions) {
      if (!entry || typeof entry !== "object") {
        throw createHttpError(400, "Each entry in questions must be an object");
      }
      const qId = assertValidUUID(entry.question_id, "question_id");
      if (!seen.has(qId)) {
        seen.add(qId);
        items.push({
          question_id: qId,
          section: entry.section ? String(entry.section).trim() : null,
        });
      }
    }
    const foundIds = await findExistingQuestionIds([...seen]);
    if (foundIds.length !== seen.size) {
      throw createHttpError(400, "One or more question_ids do not exist");
    }
    return items;
  }

  if (body.question_ids !== undefined) {
    if (!Array.isArray(body.question_ids)) {
      throw createHttpError(400, "question_ids must be an array of UUIDs");
    }
    const seen = new Set();
    for (const rawId of body.question_ids) {
      seen.add(assertValidUUID(rawId, "question_id"));
    }
    const uniqueIds = [...seen];
    const foundIds = await findExistingQuestionIds(uniqueIds);
    if (foundIds.length !== uniqueIds.length) {
      throw createHttpError(400, "One or more question_ids do not exist");
    }
    return uniqueIds.map((qId) => ({ question_id: qId, section: null }));
  }

  return null;
};

export const listTestsService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;

  let type = null;
  if (query.type) {
    type = String(query.type).trim().toLowerCase();
    if (!TEST_TYPES.includes(type)) {
      throw createHttpError(400, `type must be one of: ${TEST_TYPES.join(", ")}`);
    }
  }

  const today = getTodayIST();
  const { rows, total } = await findTests({
    examId,
    type,
    limit,
    offset,
    forStudent: true,
    today,
  });
  return {
    items: rows.map((t) => ({
      ...t,
      title: lang === "mr" ? t.title_mr || t.title : t.title,
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const createTestService = async (body) => {
  const data = validateAllowedFields(
    body,
    [
      "exam_id",
      "title",
      "title_mr",
      "type",
      "minutes",
      "negative_mark",
      "quiz_date",
      "question_ids",
      "questions",
    ],
    { requireNonEmpty: true }
  );

  const title = assertNonEmptyString(data.title, "title");
  const type = String(data.type || "").trim().toLowerCase();
  if (!TEST_TYPES.includes(type)) {
    throw createHttpError(400, `type must be one of: ${TEST_TYPES.join(", ")}`);
  }

  const minutes = parsePositiveInt(data.minutes, "minutes");
  const negativeMark = data.negative_mark !== undefined ? Number(data.negative_mark) : 0;
  if (Number.isNaN(negativeMark) || negativeMark < 0) {
    throw createHttpError(400, "negative_mark must be a non-negative number");
  }

  let examId = null;
  if (data.exam_id !== undefined && data.exam_id !== null && data.exam_id !== "") {
    examId = assertValidUUID(data.exam_id, "exam_id");
    const exam = await findExamByIdAnyStatus(examId);
    if (!exam) throw createHttpError(404, "Exam not found");
  }

  let quizDate = null;
  if (type === "daily") {
    quizDate = parseStrictDate(data.quiz_date, "quiz_date");
  } else if (data.quiz_date) {
    quizDate = parseStrictDate(data.quiz_date, "quiz_date");
  }

  const questionItems = (await normalizeTestQuestionsInput(data)) || [];

  return insertTestWithQuestions(
    {
      exam_id: examId,
      title,
      title_mr: data.title_mr ?? null,
      type,
      minutes,
      negative_mark: negativeMark,
      quiz_date: quizDate,
    },
    questionItems
  );
};

export const updateTestService = async (testId, body) => {
  const id = assertValidUUID(testId, "test ID");
  const existing = await findTestById(id);
  if (!existing) {
    throw createHttpError(404, "Test not found");
  }

  const data = validateAllowedFields(
    body,
    [
      "exam_id",
      "title",
      "title_mr",
      "type",
      "minutes",
      "negative_mark",
      "quiz_date",
      "question_ids",
      "questions",
    ],
    { requireNonEmpty: true }
  );

  const testFields = {};
  if (data.exam_id !== undefined) {
    if (data.exam_id === null || data.exam_id === "") {
      testFields.exam_id = null;
    } else {
      const examId = assertValidUUID(data.exam_id, "exam_id");
      const exam = await findExamByIdAnyStatus(examId);
      if (!exam) throw createHttpError(404, "Exam not found");
      testFields.exam_id = examId;
    }
  }
  if (data.title !== undefined) testFields.title = assertNonEmptyString(data.title, "title");
  if (data.title_mr !== undefined) testFields.title_mr = data.title_mr;
  if (data.type !== undefined) {
    const type = String(data.type).trim().toLowerCase();
    if (!TEST_TYPES.includes(type)) {
      throw createHttpError(400, `type must be one of: ${TEST_TYPES.join(", ")}`);
    }
    testFields.type = type;
  }
  if (data.minutes !== undefined) {
    testFields.minutes = parsePositiveInt(data.minutes, "minutes");
  }
  if (data.negative_mark !== undefined) {
    const neg = Number(data.negative_mark);
    if (Number.isNaN(neg) || neg < 0) {
      throw createHttpError(400, "negative_mark must be a non-negative number");
    }
    testFields.negative_mark = neg;
  }
  if (data.quiz_date !== undefined) {
    testFields.quiz_date = data.quiz_date ? parseStrictDate(data.quiz_date, "quiz_date") : null;
  }

  const questionItems = await normalizeTestQuestionsInput(data);
  if (questionItems !== null && (await hasTestResultsOrOpenAttempts(id))) {
    throw createHttpError(
      409,
      "Cannot modify questions of a test that has results or open attempts"
    );
  }
  return updateTestWithQuestions(id, testFields, questionItems);
};

export const listTestsAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const examRaw = query.exam_id || query.exam;
  const examId = examRaw ? assertValidUUID(examRaw, "exam_id") : null;

  let type = null;
  if (query.type) {
    type = String(query.type).trim().toLowerCase();
    if (!TEST_TYPES.includes(type)) {
      throw createHttpError(400, `type must be one of: ${TEST_TYPES.join(", ")}`);
    }
  }

  const { rows, total } = await findTests({
    examId,
    type,
    limit,
    offset,
    forStudent: false,
  });
  return {
    items: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getTestAdminByIdService = async (testId) => {
  const id = assertValidUUID(testId, "test ID");
  const test = await findTestById(id);
  if (!test) {
    throw createHttpError(404, "Test not found");
  }
  const questions = await findTestQuestionsLinks(id);
  return {
    ...test,
    question_count: questions.length,
    question_ids: questions.map((q) => q.question_id),
    questions,
  };
};

export const deleteTestAdminService = async (testId) => {
  const id = assertValidUUID(testId, "test ID");
  const existing = await findTestById(id);
  if (!existing) {
    throw createHttpError(404, "Test not found");
  }
  if (await hasTestResultsOrAnyAttempts(id)) {
    throw createHttpError(
      409,
      "Cannot delete a test that has results or attempts"
    );
  }
  await deleteTestById(id);
  return { deleted: true, id };
};

const startOrResumeLoadedTest = async (test, userId, query = {}) => {
  const lang = resolveLang(query);
  const rawQuestions = await findSafeTestQuestions(test.id);
  assertTestQuestionCountForStudent(test.type, rawQuestions.length);

  await finalizeExpiredAttempts({ userId });

  let attempt = await findOpenAttempt(test.id, userId);
  let resumed = false;

  if (attempt) {
    const nowMs = Date.now();
    const expiresMs = new Date(attempt.expires_at).getTime();
    if (nowMs <= expiresMs + GRACE_SECONDS * 1000) {
      resumed = true;
    } else {
      // Auto-finalise expired attempt by grading saved answers
      await finalizeExpiredAttemptWithSavedAnswers(attempt, test);
      attempt = null;

      if (test.type === "daily") {
        throw createHttpError(
          400,
          "Your attempt for today's daily quiz expired and was finalized with your saved answers"
        );
      }
    }
  }

  if (!attempt) {
    if (test.type === "daily") {
      const existingResult = await findSubmittedResultForTestAndUser(test.id, userId);
      if (existingResult) {
        throw createHttpError(400, "You have already attempted today's daily quiz");
      }
    }
    attempt = await createAttempt(test.id, userId, test.minutes);
  }

  const remainingSeconds = Math.max(
    0,
    Math.round((new Date(attempt.expires_at).getTime() - Date.now()) / 1000)
  );

  const questions = shuffleArray(rawQuestions).map((q) => localizeSafeQuestion(q, lang));

  return {
    attempt_id: attempt.id,
    resumed,
    started_at: attempt.started_at,
    expires_at: attempt.expires_at,
    remaining_seconds: remainingSeconds,
    saved_answers: attempt.answers || {},
    test: {
      ...test,
      title: lang === "mr" ? test.title_mr || test.title : test.title,
    },
    total_questions: questions.length,
    questions,
  };
};

export const saveAnswersService = async (testId, userId, body) => {
  const id = assertValidUUID(testId, "test ID");
  const payload = validateAllowedFields(body, ["answers", "attempt_id"], {
    requireNonEmpty: true,
  });

  if (
    !payload.answers ||
    typeof payload.answers !== "object" ||
    Array.isArray(payload.answers)
  ) {
    throw createHttpError(
      400,
      "answers must be an object mapping questionId to A, B, C, D, or null"
    );
  }

  const test = await findTestById(id);
  assertStudentCanAccessTest(test);

  let attempt;
  if (payload.attempt_id) {
    const attemptId = assertValidUUID(payload.attempt_id, "attempt_id");
    attempt = await findAttemptById(attemptId, id, userId);
  } else {
    attempt = await findOpenAttempt(id, userId);
  }

  if (!attempt) {
    throw createHttpError(404, "No active test attempt found");
  }
  if (attempt.submitted_at) {
    throw createHttpError(409, "This attempt has already been submitted");
  }

  const nowMs = Date.now();
  const expiresMs = new Date(attempt.expires_at).getTime();
  if (nowMs > expiresMs + GRACE_SECONDS * 1000) {
    await finalizeExpiredAttemptWithSavedAnswers(attempt, test);
    throw createHttpError(
      400,
      "Test time expired; attempt finalized with your saved answers"
    );
  }

  const links = await findTestQuestionsLinks(id);
  const validQuestionIds = new Set(links.map((l) => l.question_id));
  const merged = { ...(attempt.answers || {}) };

  for (const [qId, rawChoice] of Object.entries(payload.answers)) {
    if (!validQuestionIds.has(qId)) {
      throw createHttpError(400, `Question ${qId} does not belong to this test`);
    }
    if (rawChoice === null || rawChoice === undefined || String(rawChoice).trim() === "") {
      delete merged[qId];
      continue;
    }
    const choice = String(rawChoice).trim().toUpperCase();
    if (!QUESTION_OPTIONS.includes(choice)) {
      throw createHttpError(
        400,
        `Invalid option "${rawChoice}" for question ${qId}. Allowed: A, B, C, D`
      );
    }
    merged[qId] = choice;
  }

  const updated = await saveAttemptAnswers(attempt.id, merged);
  if (!updated) {
    throw createHttpError(409, "This attempt has already been submitted");
  }

  const remainingSeconds = Math.max(
    0,
    Math.round((new Date(updated.expires_at).getTime() - Date.now()) / 1000)
  );

  return {
    attempt_id: updated.id,
    saved_answers: updated.answers || {},
    remaining_seconds: remainingSeconds,
  };
};

export const startOrResumeTestService = async (testId, userId, query = {}) => {
  const id = assertValidUUID(testId, "test ID");
  const test = await findTestById(id);
  assertStudentCanAccessTest(test);
  return startOrResumeLoadedTest(test, userId, query);
};

export const getTodayQuizService = async (userId, query = {}) => {
  const today = getTodayIST();
  const test = await findDailyTestByDate(today);
  if (!test) {
    throw createHttpError(404, "No daily quiz is scheduled for today");
  }
  assertStudentCanAccessTest(test, today);
  return startOrResumeLoadedTest(test, userId, query);
};

export const submitTestService = async (testId, userId, body) => {
  const id = assertValidUUID(testId, "test ID");
  const payload = validateAllowedFields(body, ["answers", "attempt_id"], {
    requireNonEmpty: true,
  });

  if (
    !payload.answers ||
    typeof payload.answers !== "object" ||
    Array.isArray(payload.answers)
  ) {
    throw createHttpError(
      400,
      "answers must be an object mapping questionId to A, B, C, or D"
    );
  }

  const test = await findTestById(id);
  assertStudentCanAccessTest(test);

  let attempt;
  if (payload.attempt_id) {
    const attemptId = assertValidUUID(payload.attempt_id, "attempt_id");
    attempt = await findAttemptById(attemptId, id, userId);
  } else {
    attempt = await findLatestAttempt(id, userId);
  }

  if (!attempt) {
    throw createHttpError(400, "No active test attempt found. Start the test first");
  }

  if (attempt.submitted_at) {
    throw createHttpError(409, "This attempt has already been submitted");
  }

  const nowMs = Date.now();
  const startedMs = new Date(attempt.started_at).getTime();
  const expiresMs = new Date(attempt.expires_at).getTime();

  if (nowMs > expiresMs + GRACE_SECONDS * 1000) {
    await finalizeExpiredAttemptWithSavedAnswers(attempt, test);
    throw createHttpError(
      400,
      "Test time expired; late answers rejected and attempt finalized with your saved answers"
    );
  }

  const questions = await findTestQuestionsForGrading(id);
  if (questions.length === 0) {
    throw createHttpError(400, "This test has no questions to evaluate");
  }

  const {
    score,
    correct,
    wrong,
    skipped,
    total,
    percentage,
    level,
    normalizedAnswers,
  } = gradeTestAnswers(questions, payload.answers, test.negative_mark, { strict: true });

  const timeTaken = Math.min(
    test.minutes * 60,
    Math.max(0, Math.round((nowMs - startedMs) / 1000))
  );

  const saved = await finalizeAttemptAndSaveResult({
    attemptId: attempt.id,
    testId: id,
    userId,
    score,
    correct,
    wrong,
    timeTaken,
    level,
    answers: normalizedAnswers,
  });

  if (saved.alreadySubmitted) {
    throw createHttpError(409, "This attempt has already been submitted");
  }

  return {
    result_id: saved.result.id,
    attempt_id: attempt.id,
    score,
    correct,
    wrong,
    skipped,
    total,
    percentage,
    level,
    time_taken: timeTaken,
    recommendation: getLevelRecommendation(level),
  };
};

export const getResultByIdService = async (resultId, userId, query = {}) => {
  const id = assertValidUUID(resultId, "result ID");
  const lang = resolveLang(query);

  const result = await findResultById(id);
  if (!result) {
    throw createHttpError(404, "Result not found");
  }

  if (result.user_id !== userId) {
    throw createHttpError(403, "You are not authorized to view this result");
  }

  const questions = await findTestQuestionsForGrading(result.test_id);
  const submittedAnswers = result.answers || {};

  const formattedQuestions = questions.map((q) => ({
    id: q.id,
    topic: q.topic,
    section: q.section || null,
    question: lang === "mr" ? q.question_mr || q.question : q.question,
    option_a: lang === "mr" ? q.option_a_mr || q.option_a : q.option_a,
    option_b: lang === "mr" ? q.option_b_mr || q.option_b : q.option_b,
    option_c: lang === "mr" ? q.option_c_mr || q.option_c : q.option_c,
    option_d: lang === "mr" ? q.option_d_mr || q.option_d : q.option_d,
    correct_option: q.correct_option,
    explanation: lang === "mr" ? q.explanation_mr || q.explanation : q.explanation,
    difficulty: q.difficulty,
    selected_option: submittedAnswers[q.id] || null,
  }));

  const total = questions.length;
  const percentage = total > 0 ? Number(((result.correct / total) * 100).toFixed(2)) : 0;

  return {
    result: {
      ...result,
      test_title: lang === "mr" ? result.test_title_mr || result.test_title : result.test_title,
      total,
      percentage,
      recommendation: getLevelRecommendation(result.level),
    },
    questions: formattedQuestions,
  };
};
