import {
  uploadAttachment,
  getAttachments,
  generateAttachmentUrl,
  fetchAttachmentById,
} from "../services/attachment.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { fetchTicketById } from "../services/ticket.service.js";
import { canAccessTask, canAccessTicket } from "../utils/authorization.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

// Upload attachment
export const uploadAttachmentController = async (req, res, next) => {
  try {
    const { taskId, ticketId } = req.params;

    if (taskId && ticketId) {
      throw createHttpError(400, "Provide either task ID or ticket ID");
    }

    if (!taskId && !ticketId) {
      throw createHttpError(400, "Task ID or ticket ID is required");
    }

    let allowed = false;
    let validTaskId = null;
    let validTicketId = null;

    if (taskId) {
      validTaskId = assertValidUUID(taskId, "task ID");
      const task = await fetchTaskById(validTaskId);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      allowed = await canAccessTask(task, req.profile);
    }

    if (ticketId) {
      validTicketId = assertValidUUID(ticketId, "ticket ID");
      const ticket = await fetchTicketById(validTicketId);

      allowed = await canAccessTicket(ticket, req.profile);
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot upload attachments to this resource",
      });
    }

    if (!req.file) {
      throw createHttpError(400, "File is required");
    }

    const attachment = await uploadAttachment(req.file, {
      ticket_id: validTicketId,
      task_id: validTaskId,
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
      throw createHttpError(400, "Provide either task ID or ticket ID");
    }

    if (!taskId && !ticketId) {
      throw createHttpError(400, "Task ID or ticket ID is required");
    }

    let allowed = false;
    let validTaskId = null;
    let validTicketId = null;

    if (taskId) {
      validTaskId = assertValidUUID(taskId, "task ID");
      const task = await fetchTaskById(validTaskId);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      allowed = await canAccessTask(task, req.profile);
    } else if (ticketId) {
      validTicketId = assertValidUUID(ticketId, "ticket ID");
      const ticket = await fetchTicketById(validTicketId);

      allowed = await canAccessTicket(ticket, req.profile);
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these attachments",
      });
    }

    const attachments = await getAttachments({
      ticket_id: validTicketId,
      task_id: validTaskId,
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
    const attachmentId = assertValidUUID(
      req.params.attachmentId,
      "attachment ID"
    );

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

      allowed = await canAccessTask(task, req.profile);
    }

    if (attachment.ticket_id) {
      const ticket = await fetchTicketById(attachment.ticket_id);
      allowed = await canAccessTicket(ticket, req.profile);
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
