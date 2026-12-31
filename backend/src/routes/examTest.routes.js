import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createTestController,
  deleteTestAdminController,
  getResultController,
  getTestAdminByIdController,
  getTodayQuizController,
  listTestsAdminController,
  listTestsController,
  saveAnswersController,
  startOrResumeTestController,
  submitTestController,
  updateTestController,
} from "../controllers/examTest.controller.js";

export const examTestStudentRouter = express.Router();
examTestStudentRouter.get(
  "/tests",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  listTestsController
);
examTestStudentRouter.get(
  "/quiz/today",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  getTodayQuizController
);
examTestStudentRouter.get(
  "/tests/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  startOrResumeTestController
);
examTestStudentRouter.patch(
  "/tests/:id/answers",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  saveAnswersController
);
examTestStudentRouter.post(
  "/tests/:id/submit",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  submitTestController
);
examTestStudentRouter.get(
  "/results/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  getResultController
);

export const examTestAdminRouter = express.Router();
examTestAdminRouter.get(
  "/tests",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listTestsAdminController
);
examTestAdminRouter.get(
  "/tests/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getTestAdminByIdController
);
examTestAdminRouter.post(
  "/tests",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createTestController
);
examTestAdminRouter.put(
  "/tests/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateTestController
);
examTestAdminRouter.delete(
  "/tests/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteTestAdminController
);
