import express from "express";

import {
    getKanbanBoardController,
    moveKanbanTaskController,
} from "../controllers/kanban.controller.js";

const router = express.Router();

router.get("/:projectId/kanban", getKanbanBoardController);

router.patch("/tasks/:taskId/move", moveKanbanTaskController);

export default router;