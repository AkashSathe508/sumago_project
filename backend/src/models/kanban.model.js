import pool from "../config/db.js";


export const getKanbanBoard = async (projectId) => {
  const query = `
    SELECT
      t.*,
      p.full_name AS assigned_to_name,
      creator.full_name AS created_by_name
    FROM public.tasks t
    LEFT JOIN public.profiles p
      ON t.assigned_to = p.id
    LEFT JOIN public.profiles creator
      ON t.created_by = creator.id
    WHERE t.project_id = $1::UUID
      AND t.is_deleted = FALSE
    ORDER BY t.created_at DESC;
  `;

  const result = await pool.query(query, [projectId]);

  const board = {
    todo: [],
    in_progress: [],
    review: [],
    completed: [],
    blocked: [],
  };

  for (const task of result.rows) {
    if (board[task.status]) {
      board[task.status].push(task);
    }
  }

  return board;
};


export const moveKanbanTask = async (taskId, newStatus) => {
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

  const result = await pool.query(query, [taskId, newStatus]);

  return result.rows[0];
};