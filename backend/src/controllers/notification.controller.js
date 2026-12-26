import {
  fetchNotifications,
  readNotificationById,
  readAllNotifications,
} from "../services/notification.service.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const getNotificationsController = async (req, res, next) => {
  try {
    const unreadOnly = req.query.unreadOnly === "true";
    let limit = 50;

    if (req.query.limit !== undefined) {
      const parsed = Number(req.query.limit);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
        throw createHttpError(400, "limit must be an integer between 1 and 100");
      }
      limit = parsed;
    }

    const { notifications, unread_count } = await fetchNotifications(
      req.profile.id,
      { unreadOnly, limit }
    );

    res.status(200).json({
      success: true,
      count: notifications.length,
      unread_count,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationReadController = async (req, res, next) => {
  try {
    const notificationId = assertValidUUID(req.params.id, "notification ID");
    const updated = await readNotificationById(notificationId, req.profile.id);

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsReadController = async (req, res, next) => {
  try {
    const updatedCount = await readAllNotifications(req.profile.id);

    res.status(200).json({
      success: true,
      message: "Notifications marked as read",
      updatedCount,
    });
  } catch (error) {
    next(error);
  }
};
