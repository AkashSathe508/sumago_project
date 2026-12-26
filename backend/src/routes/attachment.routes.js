import express from "express";

import upload from "../middleware/upload.middleware.js";

import {
  uploadAttachmentController,
  addLinkController,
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

// Add web link to a ticket
router.post("/tickets/:ticketId/links", addLinkController);

// Upload attachment to a task
router.post(
  "/tasks/:taskId/attachments",
  upload.single("file"),
  uploadAttachmentController
);

// Add web link to a task
router.post("/tasks/:taskId/links", addLinkController);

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
