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

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Create task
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

    const result = await client.query(query, values);
    const newTask = result.rows[0];

    // 2. Record task creation
    await createTaskHistory(client, {
      task_id: newTask.id,
      changed_by: created_by,
      action: "created",
      old_value: null,
      new_value: newTask.title,
      remarks: "Task created successfully",
    });

    // 3. Commit transaction
    await client.query("COMMIT");

    return newTask;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Get all tasks
export const getAllTasks = async () => {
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
    WHERE t.is_deleted = FALSE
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
    WHERE id = $1::UUID
      AND is_deleted = FALSE;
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
  } = taskData;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get previous values before updating
    const oldResult = await client.query(
      `SELECT status, assigned_to, priority, due_date
       FROM public.tasks
       WHERE id = $1::UUID
       FOR UPDATE`,
      [id]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTask = oldResult.rows[0];

    // Update task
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
    ]);

    const updatedTask = result.rows[0];

    // Record status change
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

    // Record assignment change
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
    if (
      oldTask.due_date?.toISOString().slice(0, 10) !==
      updatedTask.due_date?.toISOString().slice(0, 10)
    ) {
      await createTaskHistory(client, {
        task_id: id,
        changed_by: changedBy,
        action: "due_date_changed",
        old_value: oldTask.due_date
          ? oldTask.due_date.toISOString().slice(0, 10)
          : null,
        new_value: updatedTask.due_date
          ? updatedTask.due_date.toISOString().slice(0, 10)
          : null,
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


// Delete task

export const deleteTask = async (id, deletedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check whether task exists and is not already deleted
    const oldResult = await client.query(
      `SELECT id, title, is_deleted
       FROM public.tasks
       WHERE id = $1::UUID
       FOR UPDATE`,
      [id]
    );

    if (
      oldResult.rows.length === 0 ||
      oldResult.rows[0].is_deleted
    ) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTask = oldResult.rows[0];

    // Soft delete task
    const result = await client.query(
      `UPDATE public.tasks
       SET is_deleted = TRUE,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [id]
    );

    // Record deletion history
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


export const updateTaskStatus = async (taskId, status, changedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Get the existing task status
    const oldResult = await client.query(
      `SELECT status
       FROM public.tasks
       WHERE id = $1::UUID
       FOR UPDATE`,
      [taskId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldStatus = oldResult.rows[0].status;

    // 2. Update task status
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

    // 3. Record history only when status changes
    if (oldStatus !== updatedTask.status) {
      await createTaskHistory(client, {
        task_id: taskId,
        changed_by: changedBy,
        action: "status_changed",
        old_value: oldStatus,
        new_value: updatedTask.status,
        remarks: "Task status updated",
      });
    }

    // 4. Commit both operations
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

    // Check whether the task exists and is deleted
    const oldResult = await client.query(
      `SELECT id, title, is_deleted
       FROM public.tasks
       WHERE id = $1::UUID
       FOR UPDATE`,
      [id]
    );

    if (
      oldResult.rows.length === 0 ||
      !oldResult.rows[0].is_deleted
    ) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTask = oldResult.rows[0];

    // Restore task
    const result = await client.query(
      `UPDATE public.tasks
       SET is_deleted = FALSE,
           updated_at = NOW()
       WHERE id = $1::UUID
       RETURNING *`,
      [id]
    );

    // Record restoration history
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
    SELECT *
    FROM public.tasks
    WHERE id = $1::UUID
      AND is_deleted = TRUE;
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};