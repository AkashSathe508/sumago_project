import express from "express";

import {
  getReportSummaryController,
  exportReportController,
} from "../controllers/report.controller.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

router.get(
  "/summary",
  authorizeRoles("admin", "manager"),
  getReportSummaryController
);

router.get(
  "/export",
  authorizeRoles("admin", "manager"),
  exportReportController
);

export default router;
