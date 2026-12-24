import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadExamPdf } from "../middleware/examUpload.middleware.js";
import {
  createNoteController,
  createVideoController,
  downloadNotePdfController,
  listNotesController,
  listVideosController,
  updateNoteController,
  updateVideoController,
} from "../controllers/examContent.controller.js";

export const examContentStudentRouter = express.Router();
examContentStudentRouter.get(
  "/notes",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  listNotesController
);
examContentStudentRouter.get(
  "/notes/:id/download",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  downloadNotePdfController
);
examContentStudentRouter.get(
  "/videos",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  listVideosController
);

export const examContentAdminRouter = express.Router();
examContentAdminRouter.post(
  "/notes",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  uploadExamPdf.single("pdf"),
  createNoteController
);
examContentAdminRouter.put(
  "/notes/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  uploadExamPdf.single("pdf"),
  updateNoteController
);
examContentAdminRouter.post(
  "/videos",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createVideoController
);
examContentAdminRouter.put(
  "/videos/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateVideoController
);
