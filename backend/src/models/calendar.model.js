import pool from "../config/db.js";

export const getCalendarTasks = async (startDate, endDate, userId, role) => {
  const query = `
    SELECT *
    FROM (
      -- 1. Tasks (including tasks without a project)
      SELECT
        'task'::TEXT AS type,
        t.id,
        t.project_id,
        NULL::UUID AS task_id,
        NULL::VARCHAR(32) AS ticket_code,
        t.title,
        t.description,
        t.start_date,
        t.due_date,
        NULL::TIMESTAMPTZ AS due_at,
        t.status,
        t.priority,
        t.assigned_to,
        t.created_by,
        p.full_name AS assigned_to_name,
        pr.project_name
      FROM public.tasks t
      LEFT JOIN public.projects pr
        ON t.project_id = pr.id
      LEFT JOIN public.profiles p
        ON t.assigned_to = p.id
      WHERE
        t.is_deleted = FALSE
        AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
        AND t.due_date IS NOT NULL
        AND ($1::DATE IS NULL OR t.due_date >= $1::DATE)
        AND ($2::DATE IS NULL OR t.due_date <= $2::DATE)
        AND (
          $4 = 'admin'
          OR (
            $4 = 'manager'
            AND (
              (t.project_id IS NOT NULL AND pr.manager_id = $3::UUID)
              OR (t.project_id IS NULL AND (t.assigned_to = $3::UUID OR t.created_by = $3::UUID))
            )
          )
          OR (
            $4 = 'employee'
            AND t.assigned_to = $3::UUID
            AND (
              t.project_id IS NULL
              OR EXISTS (
                SELECT 1
                FROM public.project_members pm
                WHERE pm.project_id = t.project_id
                  AND pm.user_id = $3::UUID
              )
            )
          )
        )

      UNION ALL

      -- 2. Sub-tasks with due_date
      SELECT
        'subtask'::TEXT AS type,
        s.id,
        t.project_id,
        s.task_id,
        NULL::VARCHAR(32) AS ticket_code,
        s.title,
        s.description,
        NULL::DATE AS start_date,
        s.due_date,
        NULL::TIMESTAMPTZ AS due_at,
        s.status,
        t.priority,
        s.assigned_to,
        t.created_by,
        p.full_name AS assigned_to_name,
        pr.project_name
      FROM public.subtasks s
      INNER JOIN public.tasks t
        ON s.task_id = t.id
      LEFT JOIN public.projects pr
        ON t.project_id = pr.id
      LEFT JOIN public.profiles p
        ON s.assigned_to = p.id
      WHERE
        t.is_deleted = FALSE
        AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
        AND s.due_date IS NOT NULL
        AND ($1::DATE IS NULL OR s.due_date >= $1::DATE)
        AND ($2::DATE IS NULL OR s.due_date <= $2::DATE)
        AND (
          $4 = 'admin'
          OR (
            $4 = 'manager'
            AND (
              (t.project_id IS NOT NULL AND pr.manager_id = $3::UUID)
              OR s.assigned_to = $3::UUID
            )
          )
          OR (
            $4 = 'employee'
            AND (s.assigned_to = $3::UUID OR t.assigned_to = $3::UUID)
            AND (
              t.project_id IS NULL
              OR EXISTS (
                SELECT 1
                FROM public.project_members pm
                WHERE pm.project_id = t.project_id
                  AND pm.user_id = $3::UUID
              )
            )
          )
        )

      UNION ALL

      -- 3. Tickets with due_at (evaluated in Asia/Kolkata calendar date)
      SELECT
        'ticket'::TEXT AS type,
        tk.id,
        tk.project_id,
        NULL::UUID AS task_id,
        tk.ticket_code,
        tk.title,
        tk.description,
        NULL::DATE AS start_date,
        (tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE AS due_date,
        tk.due_at,
        tk.status,
        tk.priority,
        tk.assigned_to,
        tk.raised_by AS created_by,
        p.full_name AS assigned_to_name,
        pr.project_name
      FROM public.tickets tk
      LEFT JOIN public.projects pr
        ON tk.project_id = pr.id
      LEFT JOIN public.profiles p
        ON tk.assigned_to = p.id
      WHERE
        (tk.project_id IS NULL OR pr.is_deleted = FALSE)
        AND tk.due_at IS NOT NULL
        AND ($1::DATE IS NULL OR (tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE >= $1::DATE)
        AND ($2::DATE IS NULL OR (tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE <= $2::DATE)
        AND (
          $4 = 'admin'
          OR (
            $4 = 'manager'
            AND (
              (tk.project_id IS NOT NULL AND pr.manager_id = $3::UUID)
              OR tk.raised_by = $3::UUID
              OR tk.assigned_to = $3::UUID
            )
          )
          OR (
            $4 = 'employee'
            AND (tk.raised_by = $3::UUID OR tk.assigned_to = $3::UUID)
          )
        )
    ) calendar_items
    ORDER BY due_date ASC, due_at ASC NULLS LAST;
  `;

  const result = await pool.query(query, [
    startDate || null,
    endDate || null,
    userId,
    role,
  ]);
  return result.rows;
};
