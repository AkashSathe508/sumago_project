import pool from "../config/db.js";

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