
import {
  uploadAttachment,
  getAttachments,
  generateAttachmentUrl,
  fetchAttachmentById,
} from "../services/attachment.service.js";

import { fetchTaskById } from "../services/task.service.js";
import { fetchTicketById } from "../services/ticket.service.js";
import { isProjectManager } from "../services/project.service.js";

// Check access to a task
const checkTaskAccess = async (task, req) => {
  const { role, id: userId } = req.profile;

  if (role === "admin") return true;

  if (role === "manager") {
    return await isProjectManager(task.project_id, userId);
  }

  if (role === "employee") {
    return task.assigned_to === userId;
  }

  return false;
};

// Check access to a ticket
const checkTicketAccess = async (ticket, req) => {
  const { role, id: userId } = req.profile;

  if (role === "admin") return true;

  if (role === "manager") {
    if (!ticket.project_id) return false;

    return await isProjectManager(ticket.project_id, userId);
  }

  if (role === "employee") {
    return (
      ticket.raised_by === userId ||
      ticket.assigned_to === userId
    );
  }

  return false;
};

// Upload attachment
export const uploadAttachmentController = async (req, res, next) => {
  try {
    const { taskId, ticketId } = req.params;

    if (taskId && ticketId) {
      return res.status(400).json({
        success: false,
        message: "Provide either task ID or ticket ID",
      });
    }

    if (!taskId && !ticketId) {
      return res.status(400).json({
        success: false,
        message: "Task ID or ticket ID is required",
      });
    }

    let allowed = false;

    if (taskId) {
      const task = await fetchTaskById(taskId);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      allowed = await checkTaskAccess(task, req);
    }

    if (ticketId) {
      const ticket = await fetchTicketById(ticketId);

      if (!ticket) {
        return res.status(404).json({
          success: false,
          message: "Ticket not found",
        });
      }

      allowed = await checkTicketAccess(ticket, req);
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot upload attachments to this resource",
      });
    }

    const attachment = await uploadAttachment(req.file, {
      ticket_id: ticketId || null,
      task_id: taskId || null,
      uploaded_by: req.profile.id,
    });

    res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

// Get attachments for a task or ticket
export const getAttachmentsController = async (req, res, next) => {
  try {
    const { ticketId, taskId } = req.params;

    if (taskId && ticketId) {
      return res.status(400).json({
        success: false,
        message: "Provide either task ID or ticket ID",
      });
    }

    let allowed = false;

    if (taskId) {
      const task = await fetchTaskById(taskId);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      allowed = await checkTaskAccess(task, req);
    } else if (ticketId) {
      const ticket = await fetchTicketById(ticketId);

      if (!ticket) {
        return res.status(404).json({
          success: false,
          message: "Ticket not found",
        });
      }

      allowed = await checkTicketAccess(ticket, req);
    } else {
      return res.status(400).json({
        success: false,
        message: "Task ID or ticket ID is required",
      });
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these attachments",
      });
    }

    const attachments = await getAttachments({
      ticket_id: ticketId || null,
      task_id: taskId || null,
    });

    res.status(200).json({
      success: true,
      count: attachments.length,
      data: attachments,
    });
  } catch (error) {
    next(error);
  }
};

// Generate temporary download URL
export const downloadAttachmentController = async (req, res, next) => {
  try {
    const { attachmentId } = req.params;

    const attachment = await fetchAttachmentById(attachmentId);

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found",
      });
    }

    let allowed = false;

    if (attachment.task_id) {
      const task = await fetchTaskById(attachment.task_id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Parent task not found",
        });
      }

      allowed = await checkTaskAccess(task, req);
    }

    if (attachment.ticket_id) {
      const ticket = await fetchTicketById(attachment.ticket_id);

      if (!ticket) {
        return res.status(404).json({
          success: false,
          message: "Parent ticket not found",
        });
      }

      allowed = await checkTicketAccess(ticket, req);
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot download this attachment",
      });
    }

    const signedUrl = await generateAttachmentUrl(attachmentId);

    if (!signedUrl) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Download URL generated successfully",
      data: {
        signedUrl,
        expiresIn: 600,
      },
    });
  } catch (error) {
    next(error);
  }
};
