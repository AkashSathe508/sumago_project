
import pool from "../config/db.js";

export const getCalendarTasks = async (startDate, endDate) => {
  const query = `
    SELECT
      t.id,
      t.title,
      t.description,
      t.start_date,
      t.due_date,
      t.status,
      t.priority,
      p.full_name AS assigned_to_name,
      pr.project_name
    FROM public.tasks t
    LEFT JOIN public.profiles p
      ON t.assigned_to = p.id
    LEFT JOIN public.projects pr
      ON t.project_id = pr.id
    WHERE
      t.is_deleted = FALSE
      AND t.due_date >= $1::DATE
      AND t.due_date <= $2::DATE
    ORDER BY t.due_date ASC;
  `;

  const result = await pool.query(query, [startDate, endDate]);

  return result.rows;
};
