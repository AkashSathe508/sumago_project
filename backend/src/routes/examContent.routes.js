import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadExamPdf } from "../middleware/examUpload.middleware.js";
import {
  createNoteController,
  createVideoController,
  deleteNoteAdminController,
  deleteVideoAdminController,
  downloadNotePdfController,
  getNoteAdminByIdController,
  getVideoAdminByIdController,
  listNotesAdminController,
  listNotesController,
  listVideosAdminController,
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
examContentAdminRouter.get(
  "/notes",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listNotesAdminController
);
examContentAdminRouter.get(
  "/notes/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getNoteAdminByIdController
);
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
examContentAdminRouter.delete(
  "/notes/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteNoteAdminController
);
examContentAdminRouter.get(
  "/videos",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listVideosAdminController
);
examContentAdminRouter.get(
  "/videos/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getVideoAdminByIdController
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
examContentAdminRouter.delete(
  "/videos/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteVideoAdminController
);
