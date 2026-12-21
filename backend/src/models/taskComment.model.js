import pool from "../config/db.js";

// Add comment to a task
export const createTaskComment = async (data) => {
  const { task_id, user_id, comment } = data;

  const query = `
    INSERT INTO public.task_comments (
      task_id,
      user_id,
      comment
    )
    VALUES ($1::UUID, $2::UUID, $3)
    RETURNING *;
  `;

  const result = await pool.query(query, [
    task_id,
    user_id,
    comment,
  ]);

  return result.rows[0];
};

// Get comments for a task
export const getTaskComments = async (taskId) => {
  const query = `
    SELECT
      tc.*,
      p.full_name AS user_name
    FROM public.task_comments tc
    LEFT JOIN public.profiles p
      ON tc.user_id = p.id
    WHERE tc.task_id = $1::UUID
    ORDER BY tc.created_at ASC;
  `;

  const result = await pool.query(query, [taskId]);

  return result.rows;
};