import pool from "../config/db.js";

// Create subtask
export const createSubtask = async (data) => {
  const {
    task_id,
    title,
    description,
    assigned_to,
    status,
    due_date,
  } = data;

  const query = `
    INSERT INTO public.subtasks (
      task_id,
      title,
      description,
      assigned_to,
      status,
      due_date
    )
    VALUES (
      $1::UUID,
      $2,
      $3,
      $4::UUID,
      COALESCE($5, 'todo'),
      $6
    )
    RETURNING *;
  `;

  const values = [
    task_id,
    title,
    description || null,
    assigned_to || null,
    status || null,
    due_date || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Get subtasks by task ID
export const getSubtasksByTaskId = async (taskId) => {
  const query = `
    SELECT
      s.*,
      p.full_name AS assigned_to_name
    FROM public.subtasks s
    LEFT JOIN public.profiles p ON s.assigned_to = p.id
    WHERE s.task_id = $1::UUID
    ORDER BY s.created_at DESC;
  `;

  const result = await pool.query(query, [taskId]);
  return result.rows;
};

// Update subtask
export const updateSubtask = async (id, data) => {
  const {
    title,
    description,
    assigned_to,
    status,
    due_date,
  } = data;

  const query = `
    UPDATE public.subtasks
    SET
      title = COALESCE($2, title),
      description = COALESCE($3, description),
      assigned_to = COALESCE($4::UUID, assigned_to),
      status = COALESCE($5, status),
      due_date = COALESCE($6::DATE, due_date),
      completed_at = CASE
        WHEN $5 = 'completed' THEN COALESCE(completed_at, NOW())
        WHEN $5 IS NOT NULL AND $5 != 'completed' THEN NULL
        ELSE completed_at
      END,
      updated_at = NOW()
    WHERE id = $1::UUID
    RETURNING *;
  `;

  const values = [
    id,
    title ?? null,
    description ?? null,
    assigned_to ?? null,
    status ?? null,
    due_date ?? null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Delete subtask
export const deleteSubtask = async (id) => {
  const query = `
    DELETE FROM public.subtasks
    WHERE id = $1::UUID
    RETURNING *;
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const getSubtaskById = async (id) => {
  const query = `
    SELECT *
    FROM public.subtasks
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Get subtasks assigned to a specific user under a task
export const getAssignedSubtasksByTaskId = async (taskId, userId) => {
  const query = `
    SELECT
      s.*,
      p.full_name AS assigned_to_name
    FROM public.subtasks s
    LEFT JOIN public.profiles p ON s.assigned_to = p.id
    WHERE s.task_id = $1::UUID
      AND s.assigned_to = $2::UUID
    ORDER BY s.created_at DESC;
  `;

  const result = await pool.query(query, [taskId, userId]);
  return result.rows;
};

// Check whether a user is assigned to any subtask of a task
export const hasAssignedSubtask = async (taskId, userId) => {
  const query = `
    SELECT 1
    FROM public.subtasks
    WHERE task_id = $1::UUID
      AND assigned_to = $2::UUID
    LIMIT 1;
  `;

  const result = await pool.query(query, [taskId, userId]);
  return result.rows.length > 0;
};
