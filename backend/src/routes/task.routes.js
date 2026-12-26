import express from "express";

import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
  updateTaskStatusController,
  getTaskHistoryController,
  restoreTaskController,
  
} from "../controllers/task.controller.js";

import { assignTaskController } from "../controllers/taskAssignment.controller.js";
import { moveKanbanTaskController } from "../controllers/kanban.controller.js";
import {
  taskTimerController,
  createManualTimeLogController,
  getTaskTimeLogsController,
} from "../controllers/timeLog.controller.js";

import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// Create task
router.post("/", createTaskController);

// Get all tasks
router.get("/", getAllTasksController);

// Get task by ID
router.get("/:id", getTaskByIdController);

router.patch("/:id", updateTaskController);

router.delete(
  "/:id",
  authorizeRoles("admin", "manager"),
  deleteTaskController
);

router.patch(
  "/:id/assign",
  authorizeRoles("admin", "manager"),
  assignTaskController
);

router.patch("/:id/status", updateTaskStatusController);

router.patch("/:id/move", moveKanbanTaskController);

router.get("/:id/history", getTaskHistoryController);

router.patch(
  "/:id/restore",
  authorizeRoles("admin", "manager"),
  restoreTaskController
);

router.post("/:id/timer", taskTimerController);

router.post("/:taskId/time-logs", createManualTimeLogController);

router.get("/:taskId/time-logs", getTaskTimeLogsController);

export default router;