import express from "express";

import {
  createTaskController,
  getAllTasksController,
  getTaskByIdController,
} from "../controllers/task.controller.js";

const router = express.Router();

// Create task
router.post("/", createTaskController);

// Get all tasks
router.get("/", getAllTasksController);

// Get task by ID
router.get("/:id", getTaskByIdController);

export default router;