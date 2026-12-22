import { 
  getKanbanBoard,
  moveKanbanTask
} from "../models/kanban.model.js";

export const fetchKanbanBoard = async (projectId) => {
  if (!projectId) {
    throw new Error("Project ID is required");
  }

  return await getKanbanBoard(projectId);
};
export const updateKanbanTaskStatus = async (taskId, status) => {
  const validStatuses = [
    "todo",
    "in_progress",
    "review",
    "completed",
    "blocked",
  ];

  if (!taskId) {
    throw new Error("Task ID is required");
  }

  if (!validStatuses.includes(status)) {
    throw new Error("Invalid task status");
  }

  const task = await moveKanbanTask(taskId, status);

  return task;
};