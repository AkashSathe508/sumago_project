import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  examAdminRouter,
  examDetailRouter,
  examFollowRouter,
  examPublicFixedRouter,
} from "./exam.routes.js";
import {
  examContentAdminRouter,
  examContentStudentRouter,
} from "./examContent.routes.js";
import { questionAdminRouter } from "./question.routes.js";
import {
  examTestAdminRouter,
  examTestStudentRouter,
} from "./examTest.routes.js";
import { gkAdminRouter, gkPublicRouter } from "./gk.routes.js";
import { blogAdminRouter, blogPublicRouter } from "./blog.routes.js";
import {
  getStudentDashboardController,
  getStudentSummaryController,
} from "../controllers/exam.controller.js";
import { initExamReminderCron } from "../services/examReminder.service.js";

const router = express.Router();

// Start daily 08:00 IST reminder cron (skipped automatically in tests)
initExamReminderCron();

// 1. Admin / Content Writer routes
router.use("/admin", examAdminRouter);
router.use("/admin", examContentAdminRouter);
router.use("/admin", questionAdminRouter);
router.use("/admin", examTestAdminRouter);
router.use("/admin", gkAdminRouter);
router.use("/admin", blogAdminRouter);

// 2. Fixed public routes
router.use("/", examPublicFixedRouter);
router.use("/", gkPublicRouter);
router.use("/", blogPublicRouter);

// 3. Fixed student routes (dashboard, summary, notes, videos, tests, results, daily quiz)
router.get(
  "/me/dashboard",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  getStudentDashboardController
);
router.get(
  "/summary",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("student", "admin"),
  getStudentSummaryController
);
router.use("/", examContentStudentRouter);
router.use("/", examTestStudentRouter);

// 4. Parameterized /:id routes LAST so they do not shadow fixed paths
router.use("/", examFollowRouter);
router.use("/", examDetailRouter);

export default router;
