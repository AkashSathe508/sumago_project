import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadQuestionsExcel } from "../middleware/examUpload.middleware.js";
import {
  createQuestionController,
  deleteQuestionAdminController,
  getQuestionAdminByIdController,
  listQuestionsAdminController,
  updateQuestionController,
  uploadQuestionsExcelController,
} from "../controllers/question.controller.js";

export const questionAdminRouter = express.Router();

questionAdminRouter.get(
  "/questions",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listQuestionsAdminController
);
questionAdminRouter.post(
  "/questions/upload",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  uploadQuestionsExcel.single("file"),
  uploadQuestionsExcelController
);
questionAdminRouter.get(
  "/questions/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getQuestionAdminByIdController
);
questionAdminRouter.post(
  "/questions",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createQuestionController
);
questionAdminRouter.put(
  "/questions/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateQuestionController
);
questionAdminRouter.delete(
  "/questions/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteQuestionAdminController
);
