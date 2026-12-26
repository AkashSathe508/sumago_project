import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createExamController,
  createExamDateController,
  followExamController,
  getCategoriesController,
  getExamDetailsController,
  listCalendarDatesController,
  listClosingSoonController,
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
