import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createExamController,
  createExamDateController,
  deleteExamAdminController,
  deleteExamDateAdminController,
  followExamController,
  getCategoriesController,
  getExamAdminByIdController,
  getExamDateAdminByIdController,
  getExamDetailsController,
  listCalendarDatesController,
  listClosingSoonController,
  listExamDatesAdminController,
  listExamsAdminController,
  listExamsController,
  unfollowExamController,
  updateExamController,
  updateExamDateController,
} from "../controllers/exam.controller.js";

export const examPublicFixedRouter = express.Router();
examPublicFixedRouter.get("/", listExamsController);
examPublicFixedRouter.get("/categories", getCategoriesController);
examPublicFixedRouter.get("/dates", listCalendarDatesController);
examPublicFixedRouter.get("/closing-soon", listClosingSoonController);

export const examFollowRouter = express.Router();
examFollowRouter.post(
  "/:id/follow",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  followExamController
);
examFollowRouter.delete(
  "/:id/follow",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  unfollowExamController
);

export const examDetailRouter = express.Router();
examDetailRouter.get("/:id", getExamDetailsController);

export const examAdminRouter = express.Router();
examAdminRouter.get(
  "/exams",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listExamsAdminController
);
examAdminRouter.get(
  "/exams/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getExamAdminByIdController
);
examAdminRouter.post(
  "/exams",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createExamController
);
examAdminRouter.put(
  "/exams/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateExamController
);
examAdminRouter.delete(
  "/exams/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteExamAdminController
);
examAdminRouter.get(
  "/dates",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listExamDatesAdminController
);
examAdminRouter.get(
  "/dates/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getExamDateAdminByIdController
);
examAdminRouter.post(
  "/dates",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createExamDateController
);
examAdminRouter.put(
  "/dates/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateExamDateController
);
examAdminRouter.delete(
  "/dates/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteExamDateAdminController
);
