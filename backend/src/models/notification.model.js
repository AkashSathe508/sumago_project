import pool from "../config/db.js";

export const createNotification = async ({
  user_id,
  type,
  entity_type = null,
  entity_id = null,
  title,
  message,
}) => {
  const query = `
    INSERT INTO public.notifications (
      user_id,
      type,
      entity_type,
      entity_id,
      title,
      message
    )
    VALUES ($1::UUID, $2, $3, $4::UUID, $5, $6)
    RETURNING *;
  `;

  const result = await pool.query(query, [
    user_id,
    type,
    entity_type,
    entity_id,
    title,
    message,
  ]);

  return result.rows[0];
};

export const getUserNotifications = async (
  userId,
  { unreadOnly = false, limit = 50 } = {}
) => {
  const listQuery = `
    SELECT *
    FROM public.notifications
    WHERE user_id = $1::UUID
      AND ($2::BOOLEAN = FALSE OR is_read = FALSE)
    ORDER BY created_at DESC
    LIMIT $3::INT;
  `;

  const unreadQuery = `
    SELECT COUNT(*)::INT AS unread_count
    FROM public.notifications
    WHERE user_id = $1::UUID
      AND is_read = FALSE;
  `;

  const [listRes, unreadRes] = await Promise.all([
    pool.query(listQuery, [userId, unreadOnly, limit]),
    pool.query(unreadQuery, [userId]),
  ]);

  return {
    notifications: listRes.rows,
    unread_count: unreadRes.rows[0]?.unread_count || 0,
  };
};

export const getNotificationById = async (notificationId) => {
  const query = `
    SELECT *
    FROM public.notifications
    WHERE id = $1::UUID;
  `;

  const result = await pool.query(query, [notificationId]);
  return result.rows[0];
};

export const markNotificationRead = async (notificationId, userId) => {
  const query = `
    UPDATE public.notifications
    SET
      is_read = TRUE,
      read_at = COALESCE(read_at, NOW())
    WHERE id = $1::UUID
      AND user_id = $2::UUID
    RETURNING *;
  `;

  const result = await pool.query(query, [notificationId, userId]);
  return result.rows[0];
};

export const markAllNotificationsRead = async (userId) => {
  const query = `
    UPDATE public.notifications
    SET
      is_read = TRUE,
      read_at = COALESCE(read_at, NOW())
    WHERE user_id = $1::UUID
      AND is_read = FALSE
    RETURNING id;
  `;

  const result = await pool.query(query, [userId]);
  return result.rowCount;
};
