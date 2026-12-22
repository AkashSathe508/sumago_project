import { assignTask } from "../models/task.model.js";

export const assignTaskToUser = async (
  taskId,
  assignedTo,
  changedBy
) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  if (!assignedTo) {
    throw new Error("Assigned user ID is required");
  }

  if (!changedBy) {
    throw new Error("Changed by user ID is required");
  }

  return await assignTask(taskId, assignedTo, changedBy);
};