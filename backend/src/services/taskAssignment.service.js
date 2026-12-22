import { assignTask } from "../models/task.model.js";

export const assignTaskToUser = async (taskId, assignedTo) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  if (!assignedTo) {
    throw new Error("Assigned user ID is required");
  }

  return await assignTask(taskId, assignedTo);
};