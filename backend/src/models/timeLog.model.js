import pool from "../config/db.js";
import { createHttpError } from "../utils/validation.js";

export const startTimer = async (taskId, userId) => {
  const query = `
    INSERT INTO public.time_logs (
      task_id,
      user_id,
      start_time,
      end_time,
      minutes
    )
    VALUES ($1::UUID, $2::UUID, NOW(), NULL, NULL)
    RETURNING *;
  `;

  try {
    const result = await pool.query(query, [taskId, userId]);
    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw createHttpError(409, "You already have a running timer");
    }
    throw error;
  }
};

export const stopTimer = async (taskId, userId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const openResult = await client.query(
      `SELECT id, start_time
       FROM public.time_logs
       WHERE task_id = $1::UUID
         AND user_id = $2::UUID
         AND end_time IS NULL
       FOR UPDATE`,
      [taskId, userId]
    );

    if (openResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const logId = openResult.rows[0].id;

    const updateResult = await client.query(
      `UPDATE public.time_logs
       SET
         end_time = NOW(),
         minutes = GREATEST(
           0,
           ROUND((EXTRACT(EPOCH FROM (NOW() - start_time)) / 60.0)::NUMERIC, 2)
         )
       WHERE id = $1::UUID
       RETURNING *;`,
      [logId]
    );

    await client.query("COMMIT");
    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const createManualTimeLog = async ({
  task_id,
  user_id,
  start_time,
  end_time,
  minutes,
}) => {
  if (start_time && end_time) {
    const query = `
      INSERT INTO public.time_logs (
        task_id,
        user_id,
        start_time,
        end_time,
        minutes
      )
      VALUES ($1::UUID, $2::UUID, $3::TIMESTAMPTZ, $4::TIMESTAMPTZ, $5::NUMERIC)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      task_id,
      user_id,
      start_time,
      end_time,
      minutes,
    ]);
    return result.rows[0];
  }

  const query = `
    INSERT INTO public.time_logs (
      task_id,
      user_id,
      start_time,
      end_time,
      minutes
    )
    VALUES (
      $1::UUID,
      $2::UUID,
      NOW() - ($3::NUMERIC * INTERVAL '1 minute'),
      NOW(),
      $3::NUMERIC
    )
    RETURNING *;
  `;

  const result = await pool.query(query, [task_id, user_id, minutes]);
  return result.rows[0];
};

export const getTimeLogsByTaskId = async (taskId) => {
  const query = `
    SELECT
      tl.*,
      p.full_name AS user_name
    FROM public.time_logs tl
    LEFT JOIN public.profiles p
      ON tl.user_id = p.id
    WHERE tl.task_id = $1::UUID
    ORDER BY tl.start_time DESC;
  `;

  const result = await pool.query(query, [taskId]);
  return result.rows;
};
