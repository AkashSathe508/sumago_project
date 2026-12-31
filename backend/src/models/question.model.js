import pool from "../config/db.js";

export const findQuestionsAdmin = async ({ examId, topic, difficulty, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (examId) {
    params.push(examId);
    conditions.push(`exam_id = $${params.length}::UUID`);
  }
  if (topic) {
    params.push(`%${topic}%`);
    conditions.push(`COALESCE(topic, '') ILIKE $${params.length}`);
  }
  if (difficulty) {
    params.push(difficulty);
    conditions.push(`difficulty = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.questions ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT * FROM public.questions ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const findQuestionById = async (id) => {
  const res = await pool.query(`SELECT * FROM public.questions WHERE id = $1::UUID;`, [id]);
  return res.rows[0] || null;
};

export const deleteQuestionById = async (id) => {
  const res = await pool.query(
    `DELETE FROM public.questions WHERE id = $1::UUID RETURNING id;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findExistingQuestionIds = async (ids) => {
  if (!ids || ids.length === 0) return [];
  const res = await pool.query(
    `SELECT id FROM public.questions WHERE id = ANY($1::UUID[]);`,
    [ids]
  );
  return res.rows.map((r) => r.id);
};

export const insertQuestion = async (data) => {
  const res = await pool.query(
    `INSERT INTO public.questions (
      exam_id, topic, question, question_mr,
      option_a, option_b, option_c, option_d,
      option_a_mr, option_b_mr, option_c_mr, option_d_mr,
      correct_option, explanation, explanation_mr, difficulty
    )
    VALUES (
      $1::UUID, $2, $3, $4,
      $5, $6, $7, $8,
      $9, $10, $11, $12,
      $13, $14, $15, $16
    )
    RETURNING *;`,
    [
      data.exam_id ?? null,
      data.topic ?? null,
      data.question,
      data.question_mr ?? null,
      data.option_a,
      data.option_b,
      data.option_c,
      data.option_d,
      data.option_a_mr ?? null,
      data.option_b_mr ?? null,
      data.option_c_mr ?? null,
      data.option_d_mr ?? null,
      data.correct_option,
      data.explanation ?? null,
      data.explanation_mr ?? null,
      data.difficulty ?? "medium",
    ]
  );
  return res.rows[0];
};

export const isQuestionUsedInTest = async (questionId) => {
  const res = await pool.query(
    `SELECT EXISTS (
       SELECT 1 FROM public.test_questions WHERE question_id = $1::UUID
     ) AS used;`,
    [questionId]
  );
  return Boolean(res.rows[0]?.used);
};

export const bulkInsertQuestions = async (rows) => {
  if (!rows || rows.length === 0) return [];

  const values = [];
  const placeholders = rows.map((row, idx) => {
    const base = idx * 16;
    values.push(
      row.exam_id ?? null,
      row.topic ?? null,
      row.question,
      row.question_mr ?? null,
      row.option_a,
      row.option_b,
      row.option_c,
      row.option_d,
      row.option_a_mr ?? null,
      row.option_b_mr ?? null,
      row.option_c_mr ?? null,
      row.option_d_mr ?? null,
      row.correct_option,
      row.explanation ?? null,
      row.explanation_mr ?? null,
      row.difficulty ?? "medium"
    );
    return `($${base + 1}::UUID, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13}, $${base + 14}, $${base + 15}, $${base + 16})`;
  });

  const res = await pool.query(
    `INSERT INTO public.questions (
      exam_id, topic, question, question_mr,
      option_a, option_b, option_c, option_d,
      option_a_mr, option_b_mr, option_c_mr, option_d_mr,
      correct_option, explanation, explanation_mr, difficulty
    )
    VALUES ${placeholders.join(", ")}
    RETURNING id;`,
    values
  );
  return res.rows;
};

export const updateQuestionById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) =>
    key === "exam_id" ? `${key} = $${idx + 2}::UUID` : `${key} = $${idx + 2}`
  );
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.questions SET ${sets.join(", ")} WHERE id = $1::UUID RETURNING *;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};
