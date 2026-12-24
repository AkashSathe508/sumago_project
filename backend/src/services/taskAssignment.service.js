import { assignTask } from "../models/task.model.js";
import { assertValidUUID } from "../utils/validation.js";

export const assignTaskToUser = async (taskId, assignedTo, changedBy) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validAssignedTo = assertValidUUID(assignedTo, "assigned user ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  return await assignTask(validTaskId, validAssignedTo, validChangedBy);
};
