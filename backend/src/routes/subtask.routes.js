import express from "express";

import {
  createSubtaskController,
  getSubtasksController,
  updateSubtaskController,
  deleteSubtaskController
} from "../controllers/subtask.controller.js";

const router = express.Router();

// Create subtask under a task
router.post("/:taskId/subtasks", createSubtaskController);

// Get all subtasks of a task
router.get("/:taskId/subtasks", getSubtasksController);

router.patch("/subtasks/:id", updateSubtaskController);

router.delete("/subtasks/:id", deleteSubtaskController);

export default router;