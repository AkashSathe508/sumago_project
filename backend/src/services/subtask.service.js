import {
  createSubtask,
  getSubtasksByTaskId,
   updateSubtask,
   deleteSubtask,
   getSubtaskById
} from "../models/subtask.model.js";

const validStatuses = ["todo", "in_progress", "completed", "blocked"];

export const addSubtask = async (data) => {
  const { task_id, title, status } = data;

  if (!task_id) {
    throw new Error("Task ID is required");
  }

  if (!title || !title.trim()) {
    throw new Error("Subtask title is required");
  }

  if (status && !validStatuses.includes(status)) {
    throw new Error("Invalid subtask status");
  }

  return await createSubtask(data);
};

export const fetchSubtasksByTaskId = async (taskId) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  return await getSubtasksByTaskId(taskId);
};

export const editSubtask = async (id, data) => {
  if (!id) {
    throw new Error("Subtask ID is required");
  }

  const validStatuses = ["todo", "in_progress", "completed", "blocked"];

  if (data.status && !validStatuses.includes(data.status)) {
    throw new Error("Invalid subtask status");
  }

  return await updateSubtask(id, data);
};

export const removeSubtask = async (id) => {
  if (!id) {
    throw new Error("Subtask ID is required");
  }

  return await deleteSubtask(id);
};

export const fetchSubtaskById = async (id) => {
  if (!id) {
    throw new Error("Subtask ID is required");
  }

  return await getSubtaskById(id);
};