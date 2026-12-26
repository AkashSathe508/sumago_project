import pool from "../config/db.js";
import {
  createNotification,
  getUserNotifications,
  getNotificationById,
  markNotificationRead,
  markAllNotificationsRead,
} from "../models/notification.model.js";
import { safeSendHelpdeskEmail } from "../utils/helpdeskMailer.js";
import {
  getAccessibleTaskUsers,
  getAccessibleTicketUsers,
  matchMentionsByFullName,
} from "../utils/mentions.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const fetchNotifications = async (userId, options = {}) => {
  const validUserId = assertValidUUID(userId, "user ID");
  return await getUserNotifications(validUserId, options);
};

export const readNotificationById = async (notificationId, userId) => {
  const validId = assertValidUUID(notificationId, "notification ID");
  const validUserId = assertValidUUID(userId, "user ID");

  const existing = await getNotificationById(validId);
  if (!existing) {
    throw createHttpError(404, "Notification not found");
  }

  if (existing.user_id !== validUserId) {
    throw createHttpError(403, "You cannot update another user's notification");
  }

  return await markNotificationRead(validId, validUserId);
};

export const readAllNotifications = async (userId) => {
  const validUserId = assertValidUUID(userId, "user ID");
  return await markAllNotificationsRead(validUserId);
};

/**
 * Create an in-app notification and dispatch best-effort email without throwing on failure.
 */
export const notifyAndEmailUser = async ({
  userId,
  email,
  type,
  entityType,
  entityId,
  title,
  message,
  emailSubject,
  emailText,
}) => {
  try {
    await createNotification({
      user_id: userId,
      type,
      entity_type: entityType,
      entity_id: entityId,
      title,
      message,
    });
  } catch (error) {
    console.error("[Notifications] Failed to persist notification:", error.message);
  }

  let recipientEmail = email;
  if (!recipientEmail) {
    try {
      const res = await pool.query(
        `SELECT email FROM public.profiles WHERE id = $1::UUID`,
        [userId]
      );
      recipientEmail = res.rows[0]?.email;
    } catch (error) {
      console.error("[Notifications] Failed to lookup recipient email:", error.message);
    }
  }

  if (recipientEmail) {
    await safeSendHelpdeskEmail({
      to: recipientEmail,
      subject: emailSubject || title,
      text: emailText || message,
    });
  }
};

export const notifyTicketAssigned = async (ticket, actorId) => {
  if (!ticket?.assigned_to || ticket.assigned_to === actorId) return;

  const code = ticket.ticket_code || ticket.id;
  await notifyAndEmailUser({
    userId: ticket.assigned_to,
    type: "ticket_assigned",
    entityType: "ticket",
    entityId: ticket.id,
    title: `Ticket Assigned: ${code}`,
    message: `You have been assigned ticket ${code}: ${ticket.title}`,
    emailSubject: `[Helpdesk] Ticket Assigned: ${code} - ${ticket.title}`,
    emailText: `You have been assigned ticket ${code} (${ticket.title}).\nPriority: ${ticket.priority}`,
  });
};

export const notifyTaskAssigned = async (task, actorId) => {
  if (!task?.assigned_to || task.assigned_to === actorId) return;

  await notifyAndEmailUser({
    userId: task.assigned_to,
    type: "task_assigned",
    entityType: "task",
    entityId: task.id,
    title: `Task Assigned: ${task.title}`,
    message: `You have been assigned task "${task.title}"`,
    emailSubject: `[Tasks] Task Assigned: ${task.title}`,
    emailText: `You have been assigned the task "${task.title}".\nPriority: ${task.priority}${task.due_date ? `\nDue date: ${task.due_date}` : ""}`,
  });
};

export const notifyTicketCommentAndMentions = async (
  ticket,
  commentText,
  actorProfile
) => {
  const actorId = actorProfile.id;
  const actorName = actorProfile.full_name || "A team member";
  const code = ticket.ticket_code || ticket.id;

  const accessibleUsers = await getAccessibleTicketUsers(ticket, actorId);
  const mentionedUsers = matchMentionsByFullName(commentText, accessibleUsers);
  const mentionedIds = new Set(mentionedUsers.map((u) => u.id));

  for (const user of mentionedUsers) {
    await notifyAndEmailUser({
      userId: user.id,
      email: user.email,
      type: "mention",
      entityType: "ticket",
      entityId: ticket.id,
      title: `Mentioned in ${code}`,
      message: `${actorName} mentioned you in ticket ${code}: "${commentText}"`,
      emailSubject: `[Helpdesk] ${actorName} mentioned you on ${code}`,
      emailText: `${actorName} mentioned you in a comment on ticket ${code} (${ticket.title}):\n\n"${commentText}"`,
    });
  }

  // Notify direct ticket participants (raiser, assignee, project manager) not already mentioned
  const stakeholderIds = new Set();
  if (ticket.raised_by && ticket.raised_by !== actorId) {
    stakeholderIds.add(ticket.raised_by);
  }
  if (ticket.assigned_to && ticket.assigned_to !== actorId) {
    stakeholderIds.add(ticket.assigned_to);
  }

  for (const user of accessibleUsers) {
    if (mentionedIds.has(user.id)) continue;
    const isDirectStakeholder =
      stakeholderIds.has(user.id) || user.role === "manager";
    if (!isDirectStakeholder) continue;

    await notifyAndEmailUser({
      userId: user.id,
      email: user.email,
      type: "comment",
      entityType: "ticket",
      entityId: ticket.id,
      title: `New comment on ${code}`,
      message: `${actorName} commented on ticket ${code}: "${commentText}"`,
      emailSubject: `[Helpdesk] New comment on ${code} - ${ticket.title}`,
      emailText: `${actorName} commented on ticket ${code} (${ticket.title}):\n\n"${commentText}"`,
    });
  }
};

export const notifyTaskCommentAndMentions = async (
  task,
  commentText,
  actorProfile
) => {
  const actorId = actorProfile.id;
  const actorName = actorProfile.full_name || "A team member";

  const accessibleUsers = await getAccessibleTaskUsers(task, actorId);
  const mentionedUsers = matchMentionsByFullName(commentText, accessibleUsers);
  const mentionedIds = new Set(mentionedUsers.map((u) => u.id));

  for (const user of mentionedUsers) {
    await notifyAndEmailUser({
      userId: user.id,
      email: user.email,
      type: "mention",
      entityType: "task",
      entityId: task.id,
      title: `Mentioned in task: ${task.title}`,
      message: `${actorName} mentioned you on task "${task.title}": "${commentText}"`,
      emailSubject: `[Tasks] ${actorName} mentioned you on "${task.title}"`,
      emailText: `${actorName} mentioned you in a comment on task "${task.title}":\n\n"${commentText}"`,
    });
  }

  for (const user of accessibleUsers) {
    if (mentionedIds.has(user.id)) continue;
    const isDirectStakeholder =
      user.id === task.assigned_to || user.role === "manager";
    if (!isDirectStakeholder) continue;

    await notifyAndEmailUser({
      userId: user.id,
      email: user.email,
      type: "comment",
      entityType: "task",
      entityId: task.id,
      title: `New comment on task: ${task.title}`,
      message: `${actorName} commented on task "${task.title}": "${commentText}"`,
      emailSubject: `[Tasks] New comment on "${task.title}"`,
      emailText: `${actorName} commented on task "${task.title}":\n\n"${commentText}"`,
    });
  }
};
