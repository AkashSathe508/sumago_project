
import pool from "../config/db.js";

export const getCalendarTasks = async (
  startDate,
  endDate,
  userId,
  role
) => {
  const query = `
    SELECT
      t.id,
      t.project_id,
      t.title,
      t.description,
      t.start_date,
      t.due_date,
      t.status,
      t.priority,
      t.assigned_to,
      t.created_by,
      p.full_name AS assigned_to_name,
      pr.project_name

    FROM public.tasks t

    INNER JOIN public.projects pr
      ON t.project_id = pr.id

    LEFT JOIN public.profiles p
      ON t.assigned_to = p.id

    WHERE
      t.is_deleted = FALSE
      AND pr.is_deleted = FALSE
      AND t.due_date >= $1::DATE
      AND t.due_date <= $2::DATE

      AND (
        $4 = 'admin'

        OR (
          $4 = 'manager'
          AND pr.manager_id = $3::UUID
        )

        OR (
          $4 = 'employee'
          AND t.assigned_to = $3::UUID
          AND EXISTS (
            SELECT 1
            FROM public.project_members pm
            WHERE pm.project_id = t.project_id
              AND pm.user_id = $3::UUID
          )
        )
      )

    ORDER BY t.due_date ASC;
  `;

  const result = await pool.query(query, [
    startDate,
    endDate,
    userId,
    role,
  ]);

  return result.rows;
};
