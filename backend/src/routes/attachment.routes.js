import express from "express";

import upload from "../middleware/upload.middleware.js";

import {
  uploadAttachmentController,
  getAttachmentsController,
  downloadAttachmentController,
} from "../controllers/attachment.controller.js";

const router = express.Router();

// Upload attachment to a ticket
router.post(
  "/tickets/:ticketId/attachments",
  upload.single("file"),
  uploadAttachmentController
);

// Upload attachment to a task
router.post(
  "/tasks/:taskId/attachments",
  upload.single("file"),
  uploadAttachmentController
);

// List ticket attachments
router.get(
  "/tickets/:ticketId/attachments",
  getAttachmentsController
);

// List task attachments
router.get(
  "/tasks/:taskId/attachments",
  getAttachmentsController
);

// Generate download URL
router.get(
  "/attachments/:attachmentId/download",
  downloadAttachmentController
);

export default router;
