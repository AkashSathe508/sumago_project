import {
  uploadAttachment,
  getAttachments,
  generateAttachmentUrl,
} from "../services/attachment.service.js";
// Upload attachment
export const uploadAttachmentController = async (req, res, next) => {
  try {
    const attachment = await uploadAttachment(req.file, {
      ticket_id: req.params.ticketId || null,
      task_id: req.params.taskId || null,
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

// Get attachments for a ticket or task
export const getAttachmentsController = async (req, res, next) => {
  try {
    const { ticketId, taskId } = req.params;

    const attachments = await getAttachments({
      ticket_id: ticketId,
      task_id: taskId,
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

    const signedUrl = await generateAttachmentUrl(attachmentId,req.profile.id);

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