import {
  uploadAttachment,
  addWebLink,
  getAttachments,
  generateAttachmentUrl,
  fetchAttachmentById,
} from "../services/attachment.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { fetchTicketById } from "../services/ticket.service.js";
import {
  canAccessTask,
  canAccessTicket,
  canViewTask,
} from "../utils/authorization.js";
import {
  assertValidUUID,
  createHttpError,
  validateAllowedFields,
} from "../utils/validation.js";

const verifyParentAccess = async (
  taskId,
  ticketId,
  profile,
  { write = true } = {}
) => {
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
      throw createHttpError(404, "Task not found");
    }

    allowed = write
      ? await canAccessTask(task, profile)
      : await canViewTask(task, profile);
  }

  if (ticketId) {
    validTicketId = assertValidUUID(ticketId, "ticket ID");
    const ticket = await fetchTicketById(validTicketId);
    allowed = await canAccessTicket(ticket, profile);
  }

  return { allowed, validTaskId, validTicketId };
};

// Upload attachment
export const uploadAttachmentController = async (req, res, next) => {
  try {
    const { taskId, ticketId } = req.params;
    const { allowed, validTaskId, validTicketId } = await verifyParentAccess(
      taskId,
      ticketId,
      req.profile,
      { write: true }
    );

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

// Add web link (http/https only) to a ticket or task
export const addLinkController = async (req, res, next) => {
  try {
    const { taskId, ticketId } = req.params;
    const { allowed, validTaskId, validTicketId } = await verifyParentAccess(
      taskId,
      ticketId,
      req.profile,
      { write: true }
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot add links to this resource",
      });
    }

    const body = validateAllowedFields(req.body, ["url", "link_url", "title"], {
      requireNonEmpty: true,
    });

    const link = await addWebLink({
      ticket_id: validTicketId,
      task_id: validTaskId,
      uploaded_by: req.profile.id,
      url: body.url ?? body.link_url,
      title: body.title,
    });

    res.status(201).json({
      success: true,
      message: "Web link added successfully",
      data: link,
    });
  } catch (error) {
    next(error);
  }
};

// Get attachments (files + links) for a task or ticket
export const getAttachmentsController = async (req, res, next) => {
  try {
    const { ticketId, taskId } = req.params;
    const { allowed, validTaskId, validTicketId } = await verifyParentAccess(
      taskId,
      ticketId,
      req.profile,
      { write: false }
    );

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

      allowed = await canViewTask(task, req.profile);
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

    if (attachment.attachment_type === "link" || !attachment.file_path) {
      throw createHttpError(400, "Web links do not have downloadable storage files");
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
