import pool from "../config/db.js";

export const getReportSummaryData = async ({
  userId,
  role,
  projectId = null,
  todayIST,
}) => {
  const ticketQuery = `
    SELECT
      COUNT(*)::INT AS total,
      COUNT(*) FILTER (WHERE tk.status NOT IN ('resolved', 'closed'))::INT AS open,
      COUNT(*) FILTER (WHERE tk.status IN ('resolved', 'closed'))::INT AS closed,
      COUNT(*) FILTER (WHERE tk.status = 'open')::INT AS status_open,
      COUNT(*) FILTER (WHERE tk.status = 'assigned')::INT AS status_assigned,
      COUNT(*) FILTER (WHERE tk.status = 'in_progress')::INT AS status_in_progress,
      COUNT(*) FILTER (WHERE tk.status = 'pending')::INT AS status_pending,
      COUNT(*) FILTER (WHERE tk.status = 'resolved')::INT AS status_resolved,
      COUNT(*) FILTER (WHERE tk.status = 'closed')::INT AS status_closed,
      COUNT(*) FILTER (
        WHERE tk.due_at IS NOT NULL
          AND tk.due_at < NOW()
          AND tk.status NOT IN ('resolved', 'closed')
      )::INT AS overdue
    FROM public.tickets tk
    LEFT JOIN public.projects pr ON tk.project_id = pr.id
    WHERE
      (tk.project_id IS NULL OR pr.is_deleted = FALSE)
      AND ($3::UUID IS NULL OR tk.project_id = $3::UUID)
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND tk.project_id IS NOT NULL AND pr.manager_id = $1::UUID)
      );
  `;

  const overdueTasksQuery = `
    SELECT
      t.id,
      t.title,
      t.project_id,
      pr.project_name,
      t.assigned_to,
      p.full_name AS assigned_to_name,
      t.priority,
      t.status,
      TO_CHAR(t.due_date, 'YYYY-MM-DD') AS due_date
    FROM public.tasks t
    LEFT JOIN public.projects pr ON t.project_id = pr.id
    LEFT JOIN public.profiles p ON t.assigned_to = p.id
    WHERE
      t.is_deleted = FALSE
      AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
      AND t.status <> 'completed'
      AND t.due_date IS NOT NULL
      AND t.due_date < $4::DATE
      AND ($3::UUID IS NULL OR t.project_id = $3::UUID)
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND t.project_id IS NOT NULL AND pr.manager_id = $1::UUID)
      )
    ORDER BY t.due_date ASC, t.title ASC;
  `;

  const hoursByPersonQuery = `
    SELECT
      tl.user_id,
      p.full_name,
      p.email,
      p.role,
      ROUND(COALESCE(SUM(tl.minutes), 0)::NUMERIC, 2)::DOUBLE PRECISION AS total_minutes,
      ROUND((COALESCE(SUM(tl.minutes), 0) / 60.0)::NUMERIC, 2)::DOUBLE PRECISION AS total_hours
    FROM public.time_logs tl
    INNER JOIN public.tasks t ON tl.task_id = t.id
    LEFT JOIN public.projects pr ON t.project_id = pr.id
    INNER JOIN public.profiles p ON tl.user_id = p.id
    WHERE
      tl.end_time IS NOT NULL
      AND t.is_deleted = FALSE
      AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
      AND ($3::UUID IS NULL OR t.project_id = $3::UUID)
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND t.project_id IS NOT NULL AND pr.manager_id = $1::UUID)
      )
    GROUP BY tl.user_id, p.full_name, p.email, p.role
    ORDER BY total_hours DESC, p.full_name ASC;
  `;

  const hoursByProjectQuery = `
    SELECT
      t.project_id,
      COALESCE(pr.project_name, 'Unassigned / No Project') AS project_name,
      ROUND(COALESCE(SUM(tl.minutes), 0)::NUMERIC, 2)::DOUBLE PRECISION AS total_minutes,
      ROUND((COALESCE(SUM(tl.minutes), 0) / 60.0)::NUMERIC, 2)::DOUBLE PRECISION AS total_hours
    FROM public.time_logs tl
    INNER JOIN public.tasks t ON tl.task_id = t.id
    LEFT JOIN public.projects pr ON t.project_id = pr.id
    WHERE
      tl.end_time IS NOT NULL
      AND t.is_deleted = FALSE
      AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
      AND ($3::UUID IS NULL OR t.project_id = $3::UUID)
      AND (
        $2 = 'admin'
        OR ($2 = 'manager' AND t.project_id IS NOT NULL AND pr.manager_id = $1::UUID)
      )
    GROUP BY t.project_id, pr.project_name
    ORDER BY total_hours DESC, project_name ASC;
  `;

  const [ticketRes, overdueTasksRes, personRes, projectRes] = await Promise.all([
    pool.query(ticketQuery, [userId, role, projectId]),
    pool.query(overdueTasksQuery, [userId, role, projectId, todayIST]),
    pool.query(hoursByPersonQuery, [userId, role, projectId]),
    pool.query(hoursByProjectQuery, [userId, role, projectId]),
  ]);

  const tk = ticketRes.rows[0];

  return {
    generated_at: new Date().toISOString(),
    reference_date: todayIST,
    tickets: {
      total: tk.total,
      open: tk.open,
      closed: tk.closed,
      overdue: tk.overdue,
      by_status: {
        open: tk.status_open,
        assigned: tk.status_assigned,
        in_progress: tk.status_in_progress,
        pending: tk.status_pending,
        resolved: tk.status_resolved,
        closed: tk.status_closed,
      },
    },
    overdue_tasks: {
      count: overdueTasksRes.rows.length,
      items: overdueTasksRes.rows,
    },
    hours_by_person: personRes.rows,
    hours_by_project: projectRes.rows,
  };
};
