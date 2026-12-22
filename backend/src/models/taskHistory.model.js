
import pool from "../config/db.js";

export const createTaskHistory = async (client, historyData) => {
  const {
    task_id,
    changed_by,
    action,
    old_value,
    new_value,
    remarks,
  } = historyData;

  const query = `
    INSERT INTO public.task_history (
      task_id,
      changed_by,
      action,
      old_value,
      new_value,
      remarks
    )
    VALUES (
      $1::UUID,
      $2::UUID,
      $3,
      $4,
      $5,
      $6
    )
    RETURNING *;
  `;

  const result = await client.query(query, [
    task_id,
    changed_by,
    action,
    old_value ?? null,
    new_value ?? null,
    remarks ?? null,
  ]);

  return result.rows[0];
};

// Get task history
export const getTaskHistory = async (taskId) => {
  const query = `
    SELECT
      th.*,
      p.full_name AS changed_by_name
    FROM public.task_history th
    LEFT JOIN public.profiles p
      ON th.changed_by = p.id
    WHERE th.task_id = $1::UUID
    ORDER BY th.created_at DESC;
  `;

  const result = await pool.query(query, [taskId]);

  return result.rows;
};