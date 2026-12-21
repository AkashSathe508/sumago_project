import express from "express";

import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/task.controller.js";

const router = express.Router();

// Create task
router.post("/", createTaskController);

// Get all tasks
router.get("/", getAllTasksController);

// Get task by ID
router.get("/:id", getTaskByIdController);

router.patch("/:id", updateTaskController);

router.delete("/:id", deleteTaskController);

export default router;