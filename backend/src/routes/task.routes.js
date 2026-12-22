import express from "express";

import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
  updateTaskStatusController,
  
} from "../controllers/task.controller.js";

import { assignTaskController } from "../controllers/taskAssignment.controller.js";

const router = express.Router();

// Create task
router.post("/", createTaskController);

// Get all tasks
router.get("/", getAllTasksController);

// Get task by ID
router.get("/:id", getTaskByIdController);

router.patch("/:id", updateTaskController);

router.delete("/:id", deleteTaskController);

router.patch("/:id/assign", assignTaskController);

router.patch("/:id/status", updateTaskStatusController);

export default router;