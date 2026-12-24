import pool from "../config/db.js";
import { updateTaskStatus } from "./task.model.js";

export const getKanbanBoard = async (projectId) => {
  const query = `
    SELECT
      t.*,
      p.full_name AS assigned_to_name,
      creator.full_name AS created_by_name
    FROM public.tasks t
    INNER JOIN public.projects pr
      ON t.project_id = pr.id
    LEFT JOIN public.profiles p
      ON t.assigned_to = p.id
    LEFT JOIN public.profiles creator
      ON t.created_by = creator.id
    WHERE t.project_id = $1::UUID
      AND t.is_deleted = FALSE
      AND pr.is_deleted = FALSE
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

export const moveKanbanTask = async (taskId, newStatus, changedBy) => {
  return await updateTaskStatus(
    taskId,
    newStatus,
    changedBy,
    "Task moved on Kanban board"
  );
};
