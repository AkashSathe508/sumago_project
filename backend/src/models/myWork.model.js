import pool from "../config/db.js";

export const getMyWorkItems = async (userId, role, todayIST, weekEndIST) => {
  const query = `
    SELECT *
    FROM (
      -- 1. User's active tasks (assigned_to = userId)
      SELECT
        'task'::TEXT AS type,
        t.id,
        t.project_id,
        NULL::UUID AS task_id,
        NULL::VARCHAR(32) AS ticket_code,
        t.title,
        t.status,
        t.priority,
        TO_CHAR(t.due_date, 'YYYY-MM-DD') AS due_date,
        NULL::TIMESTAMPTZ AS due_at,
        pr.project_name,
        CASE
          WHEN t.due_date < $2::DATE THEN 'overdue'
          WHEN t.due_date = $2::DATE THEN 'due_today'
          ELSE 'due_this_week'
        END AS bucket
      FROM public.tasks t
      LEFT JOIN public.projects pr ON t.project_id = pr.id
      WHERE
        t.is_deleted = FALSE
        AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
        AND t.status <> 'completed'
        AND t.assigned_to = $1::UUID
        AND t.due_date IS NOT NULL
        AND t.due_date <= $3::DATE
        AND (
          $4 <> 'employee'
          OR t.project_id IS NULL
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = t.project_id AND pm.user_id = $1::UUID
          )
        )

      UNION ALL

      -- 2. User's active subtasks (assigned_to = userId)
      SELECT
        'subtask'::TEXT AS type,
        s.id,
        t.project_id,
        s.task_id,
        NULL::VARCHAR(32) AS ticket_code,
        s.title,
        s.status,
        t.priority,
        TO_CHAR(s.due_date, 'YYYY-MM-DD') AS due_date,
        NULL::TIMESTAMPTZ AS due_at,
        pr.project_name,
        CASE
          WHEN s.due_date < $2::DATE THEN 'overdue'
          WHEN s.due_date = $2::DATE THEN 'due_today'
          ELSE 'due_this_week'
        END AS bucket
      FROM public.subtasks s
      INNER JOIN public.tasks t ON s.task_id = t.id
      LEFT JOIN public.projects pr ON t.project_id = pr.id
      WHERE
        t.is_deleted = FALSE
        AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
        AND s.status <> 'completed'
        AND s.assigned_to = $1::UUID
        AND s.due_date IS NOT NULL
        AND s.due_date <= $3::DATE
        AND (
          $4 <> 'employee'
          OR t.project_id IS NULL
          OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = t.project_id AND pm.user_id = $1::UUID
          )
        )

      UNION ALL

      -- 3. User's active tickets (assigned_to = userId OR raised_by = userId)
      SELECT
        'ticket'::TEXT AS type,
        tk.id,
        tk.project_id,
        NULL::UUID AS task_id,
        tk.ticket_code,
        tk.title,
        tk.status,
        tk.priority,
        TO_CHAR((tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE, 'YYYY-MM-DD') AS due_date,
        tk.due_at,
        pr.project_name,
        CASE
          WHEN tk.due_at < NOW() THEN 'overdue'
          WHEN (tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE = $2::DATE THEN 'due_today'
          ELSE 'due_this_week'
        END AS bucket
      FROM public.tickets tk
      LEFT JOIN public.projects pr ON tk.project_id = pr.id
      WHERE
        (tk.project_id IS NULL OR pr.is_deleted = FALSE)
        AND tk.status NOT IN ('resolved', 'closed')
        AND (tk.assigned_to = $1::UUID OR tk.raised_by = $1::UUID)
        AND tk.due_at IS NOT NULL
        AND (tk.due_at AT TIME ZONE 'Asia/Kolkata')::DATE <= $3::DATE
    ) my_items
    ORDER BY due_date ASC, due_at ASC NULLS LAST;
  `;

  const result = await pool.query(query, [userId, todayIST, weekEndIST, role]);
  return result.rows;
};
