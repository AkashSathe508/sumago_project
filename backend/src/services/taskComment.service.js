import {
  createTaskComment,
  getTaskComments,
} from "../models/taskComment.model.js";

export const addTaskComment = async (data) => {
  const { task_id, user_id, comment } = data;

  if (!task_id) {
    throw new Error("Task ID is required");
  }

  if (!user_id) {
    throw new Error("User ID is required");
  }

  if (!comment || !comment.trim()) {
    throw new Error("Comment cannot be empty");
  }

  return await createTaskComment(data);
};

export const fetchTaskComments = async (taskId) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  return await getTaskComments(taskId);
};