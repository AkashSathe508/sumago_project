import {
  getKanbanBoard,
  moveKanbanTask,
} from "../models/kanban.model.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

const VALID_STATUSES = [
  "todo",
  "in_progress",
  "review",
  "completed",
  "blocked",
];

export const fetchKanbanBoard = async (projectId) => {
  const validProjectId = assertValidUUID(projectId, "project ID");
  return await getKanbanBoard(validProjectId);
};

export const updateKanbanTaskStatus = async (taskId, status, changedBy) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  if (!status || !VALID_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid task status");
  }

  return await moveKanbanTask(validTaskId, status, validChangedBy);
};
