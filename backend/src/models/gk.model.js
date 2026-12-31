import pool from "../config/db.js";

export const findGkPosts = async ({ today, targetDate, category, limit, offset }) => {
  const conditions = ["date <= $1::DATE", "date = $2::DATE"];
  const params = [today, targetDate];

  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }

  const whereClause = conditions.join(" AND ");
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.gk_posts WHERE ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT id, TO_CHAR(date, 'YYYY-MM-DD') AS date, category, title, title_mr, content, content_mr, created_at, updated_at
     FROM public.gk_posts
     WHERE ${whereClause}
     ORDER BY date DESC, created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const findGkPostsAdmin = async ({ targetDate, category, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (targetDate) {
    params.push(targetDate);
    conditions.push(`date = $${params.length}::DATE`);
  }
  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.gk_posts ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT id, TO_CHAR(date, 'YYYY-MM-DD') AS date, category, title, title_mr, content, content_mr, created_at, updated_at
     FROM public.gk_posts
     ${whereClause}
     ORDER BY date DESC, created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const deleteGkPostById = async (id) => {
  const res = await pool.query(
    `DELETE FROM public.gk_posts WHERE id = $1::UUID RETURNING id;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findGkPostById = async (id) => {
  const res = await pool.query(
    `SELECT id, TO_CHAR(date, 'YYYY-MM-DD') AS date, category, title, title_mr, content, content_mr, created_at, updated_at
     FROM public.gk_posts
     WHERE id = $1::UUID;`,
    [id]
  );
  return res.rows[0] || null;
};

export const insertGkPost = async ({ date, category, title, title_mr, content, content_mr }) => {
  const res = await pool.query(
    `INSERT INTO public.gk_posts (date, category, title, title_mr, content, content_mr)
     VALUES ($1::DATE, $2, $3, $4, $5, $6)
     RETURNING id, TO_CHAR(date, 'YYYY-MM-DD') AS date, category, title, title_mr, content, content_mr, created_at, updated_at;`,
    [date, category, title, title_mr ?? null, content, content_mr ?? null]
  );
  return res.rows[0];
};

export const updateGkPostById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) =>
    key === "date" ? `${key} = $${idx + 2}::DATE` : `${key} = $${idx + 2}`
  );
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.gk_posts
     SET ${sets.join(", ")}
     WHERE id = $1::UUID
     RETURNING id, TO_CHAR(date, 'YYYY-MM-DD') AS date, category, title, title_mr, content, content_mr, created_at, updated_at;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};
