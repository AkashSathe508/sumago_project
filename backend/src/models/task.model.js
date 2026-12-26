import pool from "../config/db.js";
import { createTaskHistory } from "./taskHistory.model.js";
import { formatDateOnly } from "../utils/validation.js";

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
    estimated_hours,
    source,
  } = taskData;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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
        due_date,
        estimated_hours,
        source
      )
      VALUES (
        $1::UUID, $2, $3, $4::UUID, $5::UUID,
        COALESCE($6, 'medium'),
        COALESCE($7, 'todo'),
        $8, $9, $10,
        COALESCE($11, 'manual')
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
      estimated_hours ?? null,
      source || null,
    ];

    const result = await client.query(query, values);
    const newTask = result.rows[0];

    await createTaskHistory(client, {
      task_id: newTask.id,
      changed_by: created_by,
      action: "created",
      old_value: null,
      new_value: newTask.title,
      remarks: "Task created successfully",
    });

    await client.query("COMMIT");

    return newTask;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get all tasks with SQL-level authorization & soft-delete filtering
export const getAllTasks = async (userId, role) => {
  const query = `
    SELECT
      t.*,
      creator.full_name AS created_by_name,
      assignee.full_name AS assigned_to_name,
      p.project_name,
      p.manager_id
    FROM public.tasks t
    LEFT JOIN public.profiles creator
      ON t.created_by = creator.id
    LEFT JOIN public.profiles assignee
      ON t.assigned_to = assignee.id
    LEFT JOIN public.projects p
      ON t.project_id = p.id
    WHERE
      t.is_deleted = FALSE
      AND (t.project_id IS NULL OR p.is_deleted = FALSE)
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND t.project_id IS NOT NULL AND p.manager_id = $1::UUID)
        OR (
          $2 = 'employee'
          AND (
            t.assigned_to = $1::UUID
            OR EXISTS (
              SELECT 1
              FROM public.subtasks s
              WHERE s.task_id = t.id
                AND s.assigned_to = $1::UUID
            )
          )
          AND (
            t.project_id IS NULL
            OR EXISTS (
              SELECT 1
              FROM public.project_members pm
              WHERE pm.project_id = t.project_id
                AND pm.user_id = $1::UUID
            )
          )
        )
      )
    ORDER BY t.created_at DESC;
  `;

  const result = await pool.query(query, [userId, role]);
  return result.rows;
};

// Get active task by ID (excluding tasks belonging to soft-deleted projects)
export const getTaskById = async (id) => {
  const query = `
    SELECT
      t.*,
      COALESCE((
        SELECT ROUND((SUM(tl.minutes) / 60.0)::NUMERIC, 2)
        FROM public.time_logs tl
        WHERE tl.task_id = t.id
          AND tl.end_time IS NOT NULL
      ), 0)::DOUBLE PRECISION AS actual_hours
    FROM public.tasks t
    LEFT JOIN public.projects p
      ON t.project_id = p.id
    WHERE t.id = $1::UUID
      AND t.is_deleted = FALSE
      AND (t.project_id IS NULL OR p.is_deleted = FALSE);
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Update task
export const updateTask = async (id, taskData, changedBy) => {
  const {
    title,
    description,
    assigned_to,
    priority,
    status,
    start_date,
    due_date,
    estimated_hours,
    source,
  } = taskData;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.status, t.assigned_to, t.priority, t.due_date
       FROM public.tasks t
       LEFT JOIN public.projects p ON t.project_id = p.id
       WHERE t.id = $1::UUID
         AND t.is_deleted = FALSE
         AND (t.project_id IS NULL OR p.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [id]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTask = oldResult.rows[0];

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
        estimated_hours = COALESCE($9::NUMERIC, estimated_hours),
        source = COALESCE($10, source),
        completed_at = CASE
          WHEN $6 = 'completed'
            THEN COALESCE(completed_at, NOW())
          WHEN $6 IS NOT NULL AND $6 != 'completed'
            THEN NULL
          ELSE completed_at
        END,
        updated_at = NOW()
      WHERE id = $1::UUID
      RETURNING *;
    `;

    const result = await client.query(query, [
      id,
      title ?? null,
      description ?? null,
      assigned_to ?? null,
      priority ?? null,
      status ?? null,
      start_date ?? null,
      due_date ?? null,
      estimated_hours ?? null,
      source ?? null,
    ]);

    const updatedTask = result.rows[0];

    if (oldTask.status !== updatedTask.status) {
      await createTaskHistory(client, {
        task_id: id,
        changed_by: changedBy,
        action: "status_changed",
        old_value: oldTask.status,
        new_value: updatedTask.status,
        remarks: "Task status updated through general update",
      });
    }

    if (oldTask.assigned_to !== updatedTask.assigned_to) {
      await createTaskHistory(client, {
        task_id: id,
        changed_by: changedBy,
        action: "assigned",
        old_value: oldTask.assigned_to,
        new_value: updatedTask.assigned_to,
        remarks: "Task assignment updated through general update",
      });
    }

    if (oldTask.priority !== updatedTask.priority) {
      await createTaskHistory(client, {
        task_id: id,
        changed_by: changedBy,
        action: "priority_changed",
        old_value: oldTask.priority,
        new_value: updatedTask.priority,
        remarks: "Task priority updated",
      });
    }

    const oldDue = formatDateOnly(oldTask.due_date);
    const newDue = formatDateOnly(updatedTask.due_date);
    if (oldDue !== newDue) {
      await createTaskHistory(client, {
        task_id: id,
        changed_by: changedBy,
        action: "due_date_changed",
        old_value: oldDue,
        new_value: newDue,
        remarks: "Task due date updated",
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

// Soft delete task
export const deleteTask = async (id, deletedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.id, t.title, t.is_deleted
       FROM public.tasks t
       LEFT JOIN public.projects p ON t.project_id = p.id
       WHERE t.id = $1::UUID
         AND t.is_deleted = FALSE
         AND (t.project_id IS NULL OR p.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [id]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTask = oldResult.rows[0];

    const result = await client.query(
      `UPDATE public.tasks
       SET is_deleted = TRUE,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [id]
    );

    await createTaskHistory(client, {
      task_id: id,
      changed_by: deletedBy,
      action: "deleted",
      old_value: oldTask.title,
      new_value: null,
      remarks: "Task soft deleted",
    });

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const assignTask = async (taskId, assignedTo, changedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.assigned_to
       FROM public.tasks t
       LEFT JOIN public.projects p ON t.project_id = p.id
       WHERE t.id = $1::UUID
         AND t.is_deleted = FALSE
         AND (t.project_id IS NULL OR p.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [taskId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldAssignedTo = oldResult.rows[0].assigned_to;

    const updateResult = await client.query(
      `UPDATE public.tasks
       SET assigned_to = $2::UUID,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [taskId, assignedTo]
    );

    const updatedTask = updateResult.rows[0];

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

export const updateTaskStatus = async (
  taskId,
  status,
  changedBy,
  remarks = "Task status updated"
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.status
       FROM public.tasks t
       LEFT JOIN public.projects p ON t.project_id = p.id
       WHERE t.id = $1::UUID
         AND t.is_deleted = FALSE
         AND (t.project_id IS NULL OR p.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [taskId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldStatus = oldResult.rows[0].status;

    const updateResult = await client.query(
      `UPDATE public.tasks
       SET
         status = $2::VARCHAR(30),
         completed_at = CASE
           WHEN $2::VARCHAR(30) = 'completed'
             THEN COALESCE(completed_at, NOW())
           ELSE NULL
         END,
         updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [taskId, status]
    );

    const updatedTask = updateResult.rows[0];

    if (oldStatus !== updatedTask.status) {
      await createTaskHistory(client, {
        task_id: taskId,
        changed_by: changedBy,
        action: "status_changed",
        old_value: oldStatus,
        new_value: updatedTask.status,
        remarks,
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

export const restoreTask = async (id, restoredBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.id, t.title, t.is_deleted
       FROM public.tasks t
       LEFT JOIN public.projects p ON t.project_id = p.id
       WHERE t.id = $1::UUID
         AND t.is_deleted = TRUE
         AND (t.project_id IS NULL OR p.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [id]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const result = await client.query(
      `UPDATE public.tasks
       SET is_deleted = FALSE,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [id]
    );

    await createTaskHistory(client, {
      task_id: id,
      changed_by: restoredBy,
      action: "restored",
      old_value: "deleted",
      new_value: "active",
      remarks: "Task restored successfully",
    });

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getTaskForRestore = async (id) => {
  const query = `
    SELECT t.*
    FROM public.tasks t
    LEFT JOIN public.projects p ON t.project_id = p.id
    WHERE t.id = $1::UUID
      AND t.is_deleted = TRUE
      AND (t.project_id IS NULL OR p.is_deleted = FALSE);
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};
