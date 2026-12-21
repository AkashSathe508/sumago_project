import express from "express";

import {
  createTaskCommentController,
  getTaskCommentsController,
} from "../controllers/taskComment.controller.js";

const router = express.Router();

router.post("/:taskId/comments", createTaskCommentController);

router.get("/:taskId/comments", getTaskCommentsController);

export default router;