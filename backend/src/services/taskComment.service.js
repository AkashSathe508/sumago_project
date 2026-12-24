import {
  createTaskComment,
  getTaskComments,
} from "../models/taskComment.model.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const addTaskComment = async (data) => {
  const { task_id, user_id, comment } = data;

  const validTaskId = assertValidUUID(task_id, "task ID");
  const validUserId = assertValidUUID(user_id, "user ID");

  if (typeof comment !== "string" || !comment.trim()) {
    throw createHttpError(400, "Comment cannot be empty");
  }

  return await createTaskComment({
    task_id: validTaskId,
    user_id: validUserId,
    comment: comment.trim(),
  });
};

export const fetchTaskComments = async (taskId) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  return await getTaskComments(validTaskId);
};
