import pool from "../config/db.js";

export const findPublishedNotes = async ({ examId, subject, topic, limit, offset, publishedOnly = true }) => {
  const conditions = publishedOnly ? ["e.status = 'published'"] : [];
  const params = [];

  if (examId) {
    params.push(examId);
    conditions.push(`n.exam_id = $${params.length}::UUID`);
  }
  if (subject) {
    params.push(`%${subject}%`);
    conditions.push(`COALESCE(n.subject, '') ILIKE $${params.length}`);
  }
  if (topic) {
    params.push(`%${topic}%`);
    conditions.push(`COALESCE(n.topic, '') ILIKE $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM public.notes n
     INNER JOIN public.exams e ON e.id = n.exam_id
     ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT n.*, e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status
     FROM public.notes n
     INNER JOIN public.exams e ON e.id = n.exam_id
     ${whereClause}
     ORDER BY n.created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const deleteNoteById = async (id) => {
  const res = await pool.query(
    `DELETE FROM public.notes WHERE id = $1::UUID RETURNING id, pdf_path;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findNoteById = async (id) => {
  const res = await pool.query(
    `SELECT n.*, e.status AS exam_status
     FROM public.notes n
     INNER JOIN public.exams e ON e.id = n.exam_id
     WHERE n.id = $1::UUID;`,
    [id]
  );
  return res.rows[0] || null;
};

export const insertNote = async (data) => {
  const res = await pool.query(
    `INSERT INTO public.notes (exam_id, subject, topic, title, title_mr, content, content_mr, pdf_path)
     VALUES ($1::UUID, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *;`,
    [
      data.exam_id,
      data.subject ?? null,
      data.topic ?? null,
      data.title,
      data.title_mr ?? null,
      data.content ?? null,
      data.content_mr ?? null,
      data.pdf_path ?? null,
    ]
  );
  return res.rows[0];
};

export const updateNoteById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) =>
    key === "exam_id" ? `${key} = $${idx + 2}::UUID` : `${key} = $${idx + 2}`
  );
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.notes SET ${sets.join(", ")} WHERE id = $1::UUID RETURNING *;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};

export const findPublishedVideos = async ({ examId, subject, topic, limit, offset, publishedOnly = true }) => {
  const conditions = publishedOnly ? ["e.status = 'published'"] : [];
  const params = [];

  if (examId) {
    params.push(examId);
    conditions.push(`v.exam_id = $${params.length}::UUID`);
  }
  if (subject) {
    params.push(`%${subject}%`);
    conditions.push(`COALESCE(v.subject, '') ILIKE $${params.length}`);
  }
  if (topic) {
    params.push(`%${topic}%`);
    conditions.push(`COALESCE(v.topic, '') ILIKE $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM public.videos v
     INNER JOIN public.exams e ON e.id = v.exam_id
     ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT v.*, e.name AS exam_name, e.short_name AS exam_short_name, e.status AS exam_status
     FROM public.videos v
     INNER JOIN public.exams e ON e.id = v.exam_id
     ${whereClause}
     ORDER BY v.created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const deleteVideoById = async (id) => {
  const res = await pool.query(
    `DELETE FROM public.videos WHERE id = $1::UUID RETURNING id;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findVideoById = async (id) => {
  const res = await pool.query(`SELECT * FROM public.videos WHERE id = $1::UUID;`, [id]);
  return res.rows[0] || null;
};

export const insertVideo = async (data) => {
  const res = await pool.query(
    `INSERT INTO public.videos (exam_id, subject, topic, title, title_mr, youtube_url, youtube_id)
     VALUES ($1::UUID, $2, $3, $4, $5, $6, $7)
     RETURNING *;`,
    [
      data.exam_id,
      data.subject ?? null,
      data.topic ?? null,
      data.title,
      data.title_mr ?? null,
      data.youtube_url,
      data.youtube_id,
    ]
  );
  return res.rows[0];
};

export const updateVideoById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) =>
    key === "exam_id" ? `${key} = $${idx + 2}::UUID` : `${key} = $${idx + 2}`
  );
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.videos SET ${sets.join(", ")} WHERE id = $1::UUID RETURNING *;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};
