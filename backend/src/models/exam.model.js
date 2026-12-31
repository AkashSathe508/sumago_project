import pool from "../config/db.js";

export const findPublishedExams = async ({ category, q, limit, offset }) => {
  const conditions = ["status = 'published'"];
  const params = [];

  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }

  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR COALESCE(short_name, '') ILIKE $${params.length} OR COALESCE(conducted_by, '') ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.join(" AND ");

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.exams WHERE ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT *
     FROM public.exams
     WHERE ${whereClause}
     ORDER BY created_at DESC, name ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return {
    rows: listRes.rows,
    total: countRes.rows[0].total,
  };
};

export const findPublishedExamById = async (id) => {
  const res = await pool.query(
    `SELECT * FROM public.exams WHERE id = $1::UUID AND status = 'published';`,
    [id]
  );
  return res.rows[0] || null;
};

export const findExamByIdAnyStatus = async (id) => {
  const res = await pool.query(
    `SELECT * FROM public.exams WHERE id = $1::UUID;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findExamsAdmin = async ({ category, status, q, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR COALESCE(short_name, '') ILIKE $${params.length} OR COALESCE(conducted_by, '') ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.exams ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT * FROM public.exams ${whereClause}
     ORDER BY created_at DESC, name ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );
  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const getExamDependencyCounts = async (examId) => {
  const res = await pool.query(
    `SELECT
       (SELECT COUNT(*)::int FROM public.follows WHERE exam_id = $1::UUID) AS follows,
       (SELECT COUNT(*)::int FROM public.exam_dates WHERE exam_id = $1::UUID) AS dates,
       (SELECT COUNT(*)::int FROM public.notes WHERE exam_id = $1::UUID) AS notes,
       (SELECT COUNT(*)::int FROM public.videos WHERE exam_id = $1::UUID) AS videos,
       (SELECT COUNT(*)::int FROM public.questions WHERE exam_id = $1::UUID) AS questions,
       (SELECT COUNT(*)::int FROM public.tests WHERE exam_id = $1::UUID) AS tests;`,
    [examId]
  );
  return res.rows[0];
};

export const deleteExamById = async (examId) => {
  const res = await pool.query(
    `DELETE FROM public.exams WHERE id = $1::UUID RETURNING id;`,
    [examId]
  );
  return res.rows[0] || null;
};

export const findExamDatesAdmin = async ({ examId, dateType, startDate, endDate, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (examId) {
    params.push(examId);
    conditions.push(`d.exam_id = $${params.length}::UUID`);
  }
  if (dateType) {
    params.push(dateType);
    conditions.push(`d.date_type = $${params.length}`);
  }
  if (startDate && endDate) {
    params.push(startDate, endDate);
    conditions.push(`d.date BETWEEN $${params.length - 1}::DATE AND $${params.length}::DATE`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.exam_dates d ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT
       d.id, d.exam_id, d.date_type, TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
       d.official_link, d.created_at, d.updated_at,
       e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status
     FROM public.exam_dates d
     INNER JOIN public.exams e ON e.id = d.exam_id
     ${whereClause}
     ORDER BY d.date DESC, e.name ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );
  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const deleteExamDateById = async (dateId) => {
  const res = await pool.query(
    `DELETE FROM public.exam_dates WHERE id = $1::UUID RETURNING id;`,
    [dateId]
  );
  return res.rows[0] || null;
};

export const findDatesByExamId = async (examId) => {
  const res = await pool.query(
    `SELECT * FROM public.exam_dates WHERE exam_id = $1::UUID ORDER BY date ASC, created_at ASC;`,
    [examId]
  );
  return res.rows;
};

export const insertExam = async (data) => {
  const res = await pool.query(
    `INSERT INTO public.exams (
      name, name_mr, short_name, category, conducted_by,
      eligibility, eligibility_mr, age_limit, pattern, pattern_mr,
      syllabus, syllabus_mr, selection_process, selection_process_mr,
      fees, official_link, status
    )
    VALUES (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9, $10,
      $11, $12, $13, $14,
      $15, $16, $17
    )
    RETURNING *;`,
    [
      data.name,
      data.name_mr ?? null,
      data.short_name ?? null,
      data.category,
      data.conducted_by ?? null,
      data.eligibility ?? null,
      data.eligibility_mr ?? null,
      data.age_limit ?? null,
      data.pattern ?? null,
      data.pattern_mr ?? null,
      data.syllabus ?? null,
      data.syllabus_mr ?? null,
      data.selection_process ?? null,
      data.selection_process_mr ?? null,
      data.fees ?? null,
      data.official_link ?? null,
      data.status ?? "draft",
    ]
  );
  return res.rows[0];
};

export const updateExamById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) => `${key} = $${idx + 2}`);
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.exams SET ${sets.join(", ")} WHERE id = $1::UUID RETURNING *;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};

export const findCalendarDates = async ({ startDate, endDate }) => {
  const conditions = ["e.status = 'published'"];
  const params = [];

  if (startDate && endDate) {
    params.push(startDate, endDate);
    conditions.push(`d.date BETWEEN $1::DATE AND $2::DATE`);
  } else if (startDate) {
    params.push(startDate);
    conditions.push(`d.date >= $1::DATE`);
  }

  const res = await pool.query(
    `SELECT
      d.id, d.exam_id, d.date_type, TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
      d.official_link, e.name AS exam_name, e.name_mr AS exam_name_mr,
      e.short_name AS exam_short_name, e.category AS exam_category
     FROM public.exam_dates d
     INNER JOIN public.exams e ON e.id = d.exam_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY d.date ASC, e.name ASC;`,
    params
  );
  return res.rows;
};

export const findClosingSoonDates = async ({ today, endDate }) => {
  const res = await pool.query(
    `SELECT
      d.id, d.exam_id, d.date_type, TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
      d.official_link, e.name AS exam_name, e.name_mr AS exam_name_mr,
      e.short_name AS exam_short_name, e.category AS exam_category,
      (d.date - $1::DATE) AS days_left
     FROM public.exam_dates d
     INNER JOIN public.exams e ON e.id = d.exam_id
     WHERE e.status = 'published'
       AND d.date_type = 'last_date'
       AND d.date BETWEEN $1::DATE AND $2::DATE
     ORDER BY d.date ASC, e.name ASC;`,
    [today, endDate]
  );
  return res.rows;
};

export const findExamDateById = async (id) => {
  const res = await pool.query(
    `SELECT id, exam_id, date_type, TO_CHAR(date, 'YYYY-MM-DD') AS date, official_link, created_at, updated_at
     FROM public.exam_dates
     WHERE id = $1::UUID;`,
    [id]
  );
  return res.rows[0] || null;
};

export const insertExamDate = async ({ exam_id, date_type, date, official_link }) => {
  const res = await pool.query(
    `INSERT INTO public.exam_dates (exam_id, date_type, date, official_link)
     VALUES ($1::UUID, $2, $3::DATE, $4)
     RETURNING id, exam_id, date_type, TO_CHAR(date, 'YYYY-MM-DD') AS date, official_link, created_at, updated_at;`,
    [exam_id, date_type, date, official_link]
  );
  return res.rows[0];
};

export const updateExamDateById = async (id, fields, { clearReminders = false } = {}) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const keys = Object.keys(fields);
    const sets = keys.map((key, idx) =>
      key === "exam_id"
        ? `${key} = $${idx + 2}::UUID`
        : key === "date"
          ? `${key} = $${idx + 2}::DATE`
          : `${key} = $${idx + 2}`
    );
    sets.push("updated_at = NOW()");

    const res = await client.query(
      `UPDATE public.exam_dates
       SET ${sets.join(", ")}
       WHERE id = $1::UUID
       RETURNING id, exam_id, date_type, TO_CHAR(date, 'YYYY-MM-DD') AS date, official_link, created_at, updated_at;`,
      [id, ...keys.map((k) => fields[k])]
    );

    if (clearReminders && res.rows[0]) {
      await client.query(
        `DELETE FROM public.reminder_log WHERE exam_date_id = $1::UUID;`,
        [id]
      );
    }

    await client.query("COMMIT");
    return res.rows[0] || null;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const insertFollow = async (userId, examId) => {
  await pool.query(
    `INSERT INTO public.follows (user_id, exam_id)
     VALUES ($1::UUID, $2::UUID)
     ON CONFLICT (user_id, exam_id) DO NOTHING;`,
    [userId, examId]
  );
  return { following: true, exam_id: examId };
};

export const deleteFollow = async (userId, examId) => {
  const res = await pool.query(
    `DELETE FROM public.follows
     WHERE user_id = $1::UUID AND exam_id = $2::UUID
     RETURNING id;`,
    [userId, examId]
  );
  return { following: false, removed: res.rowCount > 0, exam_id: examId };
};

export const fetchStudentDashboardData = async (userId, today) => {
  const followedRes = await pool.query(
    `SELECT
      e.id, e.name, e.name_mr, e.short_name, e.category,
      nd.date_type AS next_date_type,
      TO_CHAR(nd.date, 'YYYY-MM-DD') AS next_date,
      nd.official_link AS next_official_link,
      CASE WHEN nd.date IS NOT NULL THEN (nd.date - $2::DATE)::int ELSE NULL END AS days_left
     FROM public.follows f
     INNER JOIN public.exams e ON e.id = f.exam_id
     LEFT JOIN LATERAL (
       SELECT d.date_type, d.date, d.official_link
       FROM public.exam_dates d
       WHERE d.exam_id = e.id AND d.date >= $2::DATE
       ORDER BY d.date ASC
       LIMIT 1
     ) nd ON TRUE
     WHERE f.user_id = $1::UUID AND e.status = 'published'
     ORDER BY nd.date ASC NULLS LAST, e.name ASC;`,
    [userId, today]
  );

  const recentRes = await pool.query(
    `SELECT
      r.id, r.test_id, r.score::float AS score, r.correct, r.wrong, r.time_taken, r.level, r.created_at,
      t.title AS test_title, t.title_mr AS test_title_mr, t.type AS test_type,
      (SELECT COUNT(*)::int FROM public.test_questions tq WHERE tq.test_id = r.test_id) AS total
     FROM public.results r
     INNER JOIN public.tests t ON t.id = r.test_id
     WHERE r.user_id = $1::UUID
     ORDER BY r.created_at DESC
     LIMIT 5;`,
    [userId]
  );

  const statsRes = await pool.query(
    `SELECT
      COUNT(*)::int AS tests_taken,
      COALESCE(AVG(
        CASE WHEN q_cnt.total > 0 THEN (r.correct::float / q_cnt.total) * 100 ELSE 0 END
      ), 0)::float AS average_percentage
     FROM public.results r
     LEFT JOIN LATERAL (
       SELECT COUNT(*)::int AS total FROM public.test_questions tq WHERE tq.test_id = r.test_id
     ) q_cnt ON TRUE
     WHERE r.user_id = $1::UUID;`,
    [userId]
  );

  return {
    followedExams: followedRes.rows,
    recentResults: recentRes.rows,
    stats: statsRes.rows[0],
  };
};

export const fetchStudentSummaryData = async (userId, today, sevenDaysLater) => {
  const followedRes = await pool.query(
    `SELECT COUNT(*)::int AS cnt
     FROM public.follows f
     INNER JOIN public.exams e ON e.id = f.exam_id
     WHERE f.user_id = $1::UUID AND e.status = 'published';`,
    [userId]
  );

  const closingRes = await pool.query(
    `SELECT COUNT(*)::int AS cnt
     FROM public.exam_dates d
     INNER JOIN public.exams e ON e.id = d.exam_id
     WHERE e.status = 'published'
       AND d.date_type = 'last_date'
       AND d.date BETWEEN $1::DATE AND $2::DATE;`,
    [today, sevenDaysLater]
  );

  const testsRes = await pool.query(
    `SELECT COUNT(*)::int AS cnt FROM public.results WHERE user_id = $1::UUID;`,
    [userId]
  );

  const latestRes = await pool.query(
    `SELECT score::float AS score, level
     FROM public.results
     WHERE user_id = $1::UUID
     ORDER BY created_at DESC
     LIMIT 1;`,
    [userId]
  );

  const latest = latestRes.rows[0] || null;

  return {
    followed_exams: followedRes.rows[0].cnt,
    closing_soon: closingRes.rows[0].cnt,
    tests_attempted: testsRes.rows[0].cnt,
    last_score: latest ? latest.score : null,
    level: latest ? latest.level : null,
  };
};
