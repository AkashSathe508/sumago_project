import pool from "../config/db.js";

export const findPublishedBlogs = async ({ limit, offset }) => {
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.blogs WHERE status = 'published';`
  );

  const listRes = await pool.query(
    `SELECT b.*, p.full_name AS author_name
     FROM public.blogs b
     LEFT JOIN public.profiles p ON p.id = b.author_id
     WHERE b.status = 'published'
     ORDER BY b.created_at DESC
     LIMIT $1 OFFSET $2;`,
    [limit, offset]
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const findPublishedBlogById = async (id) => {
  const res = await pool.query(
    `SELECT b.*, p.full_name AS author_name
     FROM public.blogs b
     LEFT JOIN public.profiles p ON p.id = b.author_id
     WHERE b.id = $1::UUID AND b.status = 'published';`,
    [id]
  );
  return res.rows[0] || null;
};

export const findBlogsAdmin = async ({ status, q, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`b.status = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    conditions.push(`(b.title ILIKE $${params.length} OR COALESCE(b.title_mr, '') ILIKE $${params.length})`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS total FROM public.blogs b ${whereClause};`,
    params
  );

  const listParams = [...params, limit, offset];
  const listRes = await pool.query(
    `SELECT b.*, p.full_name AS author_name
     FROM public.blogs b
     LEFT JOIN public.profiles p ON p.id = b.author_id
     ${whereClause}
     ORDER BY b.created_at DESC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length};`,
    listParams
  );

  return { rows: listRes.rows, total: countRes.rows[0].total };
};

export const deleteBlogById = async (id) => {
  const res = await pool.query(
    `DELETE FROM public.blogs WHERE id = $1::UUID RETURNING id, image_path;`,
    [id]
  );
  return res.rows[0] || null;
};

export const findBlogByIdAnyStatus = async (id) => {
  const res = await pool.query(`SELECT * FROM public.blogs WHERE id = $1::UUID;`, [id]);
  return res.rows[0] || null;
};

export const insertBlog = async (data) => {
  const res = await pool.query(
    `INSERT INTO public.blogs (title, title_mr, content, content_mr, image_path, author_id, status)
     VALUES ($1, $2, $3, $4, $5, $6::UUID, $7)
     RETURNING *;`,
    [
      data.title,
      data.title_mr ?? null,
      data.content,
      data.content_mr ?? null,
      data.image_path ?? null,
      data.author_id ?? null,
      data.status ?? "draft",
    ]
  );
  return res.rows[0];
};

export const updateBlogById = async (id, fields) => {
  const keys = Object.keys(fields);
  const sets = keys.map((key, idx) => `${key} = $${idx + 2}`);
  sets.push("updated_at = NOW()");

  const res = await pool.query(
    `UPDATE public.blogs SET ${sets.join(", ")} WHERE id = $1::UUID RETURNING *;`,
    [id, ...keys.map((k) => fields[k])]
  );
  return res.rows[0] || null;
};
