import pool from "../config/db.js";
import { createTaskHistory } from "./taskHistory.model.js";

// Create a task
export const createTask = async (taskData) => {
  const {
    project_id,
    title,
    description,
    created_by,
    assigned_to,
    priority,
    status,
    start_date,
    due_date,
  } = taskData;

  const query = `
    INSERT INTO public.tasks (
      project_id,
      title,
      description,
      created_by,
      assigned_to,
      priority,
      status,
      start_date,
      due_date
    )
    VALUES (
      $1::UUID, $2, $3, $4::UUID, $5::UUID,
      COALESCE($6, 'medium'),
      COALESCE($7, 'todo'),
      $8, $9
    )
    RETURNING *;
  `;

  const values = [
    project_id || null,
    title,
    description || null,
    created_by,
    assigned_to || null,
    priority || null,
    status || null,
    start_date || null,
    due_date || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Get all tasks
export const getAllTasks = async () => {
  const query = `
    SELECT
      t.*,
      creator.full_name AS created_by_name,
      assignee.full_name AS assigned_to_name,
      p.project_name
    FROM public.tasks t
    LEFT JOIN public.profiles creator ON t.created_by = creator.id
    LEFT JOIN public.profiles assignee ON t.assigned_to = assignee.id
    LEFT JOIN public.projects p ON t.project_id = p.id
    ORDER BY t.created_at DESC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// Get task by ID
export const getTaskById = async (id) => {
  const query = `
    SELECT *
    FROM public.tasks
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Update task
export const updateTask = async (id, taskData) => {
  const {
    title,
    description,
    assigned_to,
    priority,
    status,
    start_date,
    due_date,
  } = taskData;

  const query = `
    UPDATE public.tasks
    SET
      title = COALESCE($2, title),
      description = COALESCE($3, description),
      assigned_to = COALESCE($4::UUID, assigned_to),
      priority = COALESCE($5, priority),
      status = COALESCE($6, status),
      start_date = COALESCE($7::DATE, start_date),
      due_date = COALESCE($8::DATE, due_date),
      completed_at = CASE
        WHEN $6 = 'completed' THEN COALESCE(completed_at, NOW())
        WHEN $6 IS NOT NULL AND $6 != 'completed' THEN NULL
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
    priority ?? null,
    status ?? null,
    start_date ?? null,
    due_date ?? null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Delete task
export const deleteTask = async (id) => {
  const query = `
    DELETE FROM public.tasks
    WHERE id = $1::UUID
    RETURNING *;
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const assignTask = async (taskId, assignedTo, changedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get existing assignment
    const oldResult = await client.query(
      `SELECT assigned_to
       FROM public.tasks
       WHERE id = $1::UUID
       FOR UPDATE`,
      [taskId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldAssignedTo = oldResult.rows[0].assigned_to;

    // Update assignment
    const updateResult = await client.query(
      `UPDATE public.tasks
       SET assigned_to = $2::UUID,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [taskId, assignedTo]
    );

    const updatedTask = updateResult.rows[0];

    // Record history only when assignment changes
    if (oldAssignedTo !== updatedTask.assigned_to) {
      await createTaskHistory(client, {
        task_id: taskId,
        changed_by: changedBy,
        action: "assigned",
        old_value: oldAssignedTo,
        new_value: updatedTask.assigned_to,
        remarks: "Task assignment updated",
      });
    }

    await client.query("COMMIT");

    return updatedTask;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateTaskStatus = async (taskId, status) => {
  const query = `
    UPDATE public.tasks
    SET
      status = $2::VARCHAR(30),
      completed_at = CASE
        WHEN $2::VARCHAR(30) = 'completed'
          THEN COALESCE(completed_at, NOW())
        ELSE NULL
      END,
      updated_at = NOW()
    WHERE id = $1::UUID
    RETURNING *;
  `;

  const result = await pool.query(query, [taskId, status]);

  return result.rows[0];
};