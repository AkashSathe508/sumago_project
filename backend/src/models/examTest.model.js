import pool from "../config/db.js";
import { createHttpError } from "../utils/validation.js";

const mapDailyQuizUniqueError = (err) => {
  if (
    err?.code === "23505" &&
    (err.constraint === "uq_tests_daily_quiz_date" ||
      String(err.message || "").includes("uq_tests_daily_quiz_date"))
  ) {
    throw createHttpError(409, "A daily quiz already exists for this quiz_date");
  }
  throw err;
};

export const findTests = async ({ examId, type, limit, offset, forStudent = true, today = null }) => {
  const conditions = [];
  const params = [];

  if (examId) {
    params.push(examId);
    conditions.push(`t.exam_id = $${params.length}::UUID`);
  }
  if (type) {
    params.push(type);
    conditions.push(`t.type = $${params.length}`);
  }
  if (forStudent) {
    conditions.push(`(t.exam_id IS NULL OR e.status = 'published')`);
    if (today) {
      params.push(today);
      conditions.push(`(t.type <> 'daily' OR t.quiz_date IS NULL OR t.quiz_date <= $${params.length}::DATE)`);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM public.tests t
     LEFT JOIN public.exams e ON e.id = t.exam_id
     ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT
      t.id, t.exam_id, t.title, t.title_mr, t.type, t.minutes,
      t.negative_mark::float AS negative_mark,
      TO_CHAR(t.quiz_date, 'YYYY-MM-DD') AS quiz_date,
      t.created_at, t.updated_at,
      e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status,
      COUNT(tq.question_id)::int AS question_count
     FROM public.tests t
     LEFT JOIN public.exams e ON e.id = t.exam_id
     LEFT JOIN public.test_questions tq ON tq.test_id = t.id
     ${whereClause}
     GROUP BY t.id, e.name, e.short_name, e.status
     ORDER BY t.created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const findTestById = async (testId) => {
  const res = await pool.query(
    `SELECT
      t.id, t.exam_id, t.title, t.title_mr, t.type, t.minutes,
      t.negative_mark::float AS negative_mark,
      TO_CHAR(t.quiz_date, 'YYYY-MM-DD') AS quiz_date,
      t.created_at, t.updated_at,
      e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status
     FROM public.tests t
     LEFT JOIN public.exams e ON e.id = t.exam_id
     WHERE t.id = $1::UUID;`,
    [testId]
  );
  return res.rows[0] || null;
};

export const findDailyTestByDate = async (quizDate) => {
  const res = await pool.query(
    `SELECT
      t.id, t.exam_id, t.title, t.title_mr, t.type, t.minutes,
      t.negative_mark::float AS negative_mark,
      TO_CHAR(t.quiz_date, 'YYYY-MM-DD') AS quiz_date,
      t.created_at, t.updated_at,
      e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status
     FROM public.tests t
     LEFT JOIN public.exams e ON e.id = t.exam_id
     WHERE t.type = 'daily' AND t.quiz_date = $1::DATE
       AND (t.exam_id IS NULL OR e.status = 'published')
     ORDER BY t.created_at DESC
     LIMIT 1;`,
    [quizDate]
  );
  return res.rows[0] || null;
};

export const hasTestResultsOrOpenAttempts = async (testId) => {
  const res = await pool.query(
    `SELECT (
       EXISTS (SELECT 1 FROM public.results WHERE test_id = $1::UUID)
       OR EXISTS (SELECT 1 FROM public.test_attempts WHERE test_id = $1::UUID AND submitted_at IS NULL)
     ) AS locked;`,
    [testId]
  );
  return Boolean(res.rows[0]?.locked);
};

export const hasTestResultsOrAnyAttempts = async (testId) => {
  const res = await pool.query(
    `SELECT (
       EXISTS (SELECT 1 FROM public.results WHERE test_id = $1::UUID)
       OR EXISTS (SELECT 1 FROM public.test_attempts WHERE test_id = $1::UUID)
     ) AS locked;`,
    [testId]
  );
  return Boolean(res.rows[0]?.locked);
};

export const findTestQuestionsLinks = async (testId) => {
  const res = await pool.query(
    `SELECT question_id, section
     FROM public.test_questions
     WHERE test_id = $1::UUID;`,
    [testId]
  );
  return res.rows;
};

export const deleteTestById = async (testId) => {
  const res = await pool.query(
    `DELETE FROM public.tests WHERE id = $1::UUID RETURNING id;`,
    [testId]
  );
  return res.rows[0] || null;
};

// Safe projection: explicitly excludes correct_option and explanation
export const findSafeTestQuestions = async (testId) => {
  const res = await pool.query(
    `SELECT
      q.id, q.exam_id, q.topic,
      q.question, q.question_mr,
      q.option_a, q.option_b, q.option_c, q.option_d,
      q.option_a_mr, q.option_b_mr, q.option_c_mr, q.option_d_mr,
      q.difficulty, tq.section
     FROM public.test_questions tq
     INNER JOIN public.questions q ON q.id = tq.question_id
     WHERE tq.test_id = $1::UUID;`,
    [testId]
  );
  return res.rows;
};

// Full projection: used ONLY on server during grading or owner result review
export const findTestQuestionsForGrading = async (testId) => {
  const res = await pool.query(
    `SELECT
      q.id, q.topic, q.question, q.question_mr,
      q.option_a, q.option_b, q.option_c, q.option_d,
      q.option_a_mr, q.option_b_mr, q.option_c_mr, q.option_d_mr,
      q.correct_option, q.explanation, q.explanation_mr,
      q.difficulty, tq.section
     FROM public.test_questions tq
     INNER JOIN public.questions q ON q.id = tq.question_id
     WHERE tq.test_id = $1::UUID;`,
    [testId]
  );
  return res.rows;
};

export const insertTestWithQuestions = async (testData, questionItems) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const testRes = await client.query(
      `INSERT INTO public.tests (exam_id, title, title_mr, type, minutes, negative_mark, quiz_date)
       VALUES ($1::UUID, $2, $3, $4, $5, $6, $7::DATE)
       RETURNING id, exam_id, title, title_mr, type, minutes, negative_mark::float AS negative_mark, TO_CHAR(quiz_date, 'YYYY-MM-DD') AS quiz_date, created_at, updated_at;`,
      [
        testData.exam_id ?? null,
        testData.title,
        testData.title_mr ?? null,
        testData.type,
        testData.minutes,
        testData.negative_mark ?? 0,
        testData.quiz_date ?? null,
      ]
    );
    const created = testRes.rows[0];

    if (questionItems && questionItems.length > 0) {
      const vals = [];
      const ph = questionItems.map((item, idx) => {
        const b = idx * 3;
        vals.push(created.id, item.question_id, item.section ?? null);
        return `($${b + 1}::UUID, $${b + 2}::UUID, $${b + 3})`;
      });
      await client.query(
        `INSERT INTO public.test_questions (test_id, question_id, section) VALUES ${ph.join(", ")};`,
        vals
      );
    }

    await client.query("COMMIT");
    return { ...created, question_count: questionItems.length };
  } catch (err) {
    await client.query("ROLLBACK");
    mapDailyQuizUniqueError(err);
  } finally {
    client.release();
  }
};

export const updateTestWithQuestions = async (testId, fields, questionItems) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let updated;
    const keys = Object.keys(fields);
    if (keys.length > 0) {
      const sets = keys.map((key, idx) =>
        key === "exam_id"
          ? `${key} = $${idx + 2}::UUID`
          : key === "quiz_date"
            ? `${key} = $${idx + 2}::DATE`
            : `${key} = $${idx + 2}`
      );
      sets.push("updated_at = NOW()");
      const res = await client.query(
        `UPDATE public.tests
         SET ${sets.join(", ")}
         WHERE id = $1::UUID
         RETURNING id, exam_id, title, title_mr, type, minutes, negative_mark::float AS negative_mark, TO_CHAR(quiz_date, 'YYYY-MM-DD') AS quiz_date, created_at, updated_at;`,
        [testId, ...keys.map((k) => fields[k])]
      );
      updated = res.rows[0];
    } else {
      const res = await client.query(
        `SELECT id, exam_id, title, title_mr, type, minutes, negative_mark::float AS negative_mark, TO_CHAR(quiz_date, 'YYYY-MM-DD') AS quiz_date, created_at, updated_at FROM public.tests WHERE id = $1::UUID;`,
        [testId]
      );
      updated = res.rows[0];
    }

    if (questionItems !== null) {
      await client.query(`DELETE FROM public.test_questions WHERE test_id = $1::UUID;`, [testId]);
      if (questionItems.length > 0) {
        const vals = [];
        const ph = questionItems.map((item, idx) => {
          const b = idx * 3;
          vals.push(testId, item.question_id, item.section ?? null);
          return `($${b + 1}::UUID, $${b + 2}::UUID, $${b + 3})`;
        });
        await client.query(
          `INSERT INTO public.test_questions (test_id, question_id, section) VALUES ${ph.join(", ")};`,
          vals
        );
      }
    }

    await client.query("COMMIT");
    return updated;
  } catch (err) {
    await client.query("ROLLBACK");
    mapDailyQuizUniqueError(err);
  } finally {
    client.release();
  }
};

export const findLatestAttempt = async (testId, userId) => {
  const res = await pool.query(
    `SELECT * FROM public.test_attempts
     WHERE test_id = $1::UUID AND user_id = $2::UUID
     ORDER BY started_at DESC
     LIMIT 1;`,
    [testId, userId]
  );
  return res.rows[0] || null;
};

export const findOpenAttempt = async (testId, userId) => {
  const res = await pool.query(
    `SELECT * FROM public.test_attempts
     WHERE test_id = $1::UUID AND user_id = $2::UUID AND submitted_at IS NULL
     ORDER BY started_at DESC
     LIMIT 1;`,
    [testId, userId]
  );
  return res.rows[0] || null;
};

export const findAttemptById = async (attemptId, testId, userId) => {
  const res = await pool.query(
    `SELECT * FROM public.test_attempts
     WHERE id = $1::UUID AND test_id = $2::UUID AND user_id = $3::UUID;`,
    [attemptId, testId, userId]
  );
  return res.rows[0] || null;
};

export const saveAttemptAnswers = async (attemptId, answers) => {
  const res = await pool.query(
    `UPDATE public.test_attempts
     SET answers = $2::JSONB
     WHERE id = $1::UUID AND submitted_at IS NULL
     RETURNING id, test_id, user_id, started_at, expires_at, submitted_at, answers;`,
    [attemptId, JSON.stringify(answers || {})]
  );
  return res.rows[0] || null;
};

export const findExpiredOpenAttempts = async ({ userId = null, graceSeconds = 30 } = {}) => {
  const params = [graceSeconds];
  const userClause = userId ? `AND a.user_id = $2::UUID` : "";
  if (userId) params.push(userId);

  const res = await pool.query(
    `SELECT
       a.id, a.test_id, a.user_id, a.started_at, a.expires_at, a.answers,
       t.minutes, t.negative_mark::float AS negative_mark
     FROM public.test_attempts a
     INNER JOIN public.tests t ON t.id = a.test_id
     WHERE a.submitted_at IS NULL
       AND a.expires_at + ($1 * INTERVAL '1 second') < NOW()
       ${userClause}
     ORDER BY a.expires_at ASC
     LIMIT 100;`,
    params
  );
  return res.rows;
};

export const createAttempt = async (testId, userId, minutes) => {
  try {
    const res = await pool.query(
      `INSERT INTO public.test_attempts (test_id, user_id, started_at, expires_at)
       VALUES ($1::UUID, $2::UUID, NOW(), NOW() + ($3 * INTERVAL '1 minute'))
       RETURNING *, EXTRACT(EPOCH FROM (expires_at - NOW()))::int AS remaining_seconds;`,
      [testId, userId, minutes]
    );
    return res.rows[0];
  } catch (err) {
    if (
      err?.code === "23505" &&
      (err.constraint === "uq_test_attempts_open" ||
        String(err.message || "").includes("uq_test_attempts_open"))
    ) {
      const existing = await findOpenAttempt(testId, userId);
      if (existing) return existing;
      throw createHttpError(409, "An open attempt already exists for this test");
    }
    throw err;
  }
};

export const finalizeAttemptAndSaveResult = async ({
  attemptId,
  testId,
  userId,
  score,
  correct,
  wrong,
  timeTaken,
  level,
  answers,
}) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const attemptRes = await client.query(
      `UPDATE public.test_attempts
       SET submitted_at = NOW()
       WHERE id = $1::UUID AND submitted_at IS NULL
       RETURNING id;`,
      [attemptId]
    );

    if (attemptRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return { alreadySubmitted: true, result: null };
    }

    const resultRes = await client.query(
      `INSERT INTO public.results (test_id, attempt_id, user_id, score, correct, wrong, time_taken, level, answers)
       VALUES ($1::UUID, $2::UUID, $3::UUID, $4, $5, $6, $7, $8, $9::JSONB)
       RETURNING id, test_id, attempt_id, user_id, score::float AS score, correct, wrong, time_taken, level, answers, created_at;`,
      [testId, attemptId, userId, score, correct, wrong, timeTaken, level, JSON.stringify(answers)]
    );

    await client.query("COMMIT");
    return { alreadySubmitted: false, result: resultRes.rows[0] };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const findSubmittedResultForTestAndUser = async (testId, userId) => {
  const res = await pool.query(
    `SELECT id FROM public.results WHERE test_id = $1::UUID AND user_id = $2::UUID LIMIT 1;`,
    [testId, userId]
  );
  return res.rows[0] || null;
};

export const findResultById = async (resultId) => {
  const res = await pool.query(
    `SELECT
      r.id, r.test_id, r.attempt_id, r.user_id, r.score::float AS score,
      r.correct, r.wrong, r.time_taken, r.level, r.answers, r.created_at,
      t.title AS test_title, t.title_mr AS test_title_mr, t.type AS test_type,
      t.minutes, t.negative_mark::float AS negative_mark
     FROM public.results r
     INNER JOIN public.tests t ON t.id = r.test_id
     WHERE r.id = $1::UUID;`,
    [resultId]
  );
  return res.rows[0] || null;
};
