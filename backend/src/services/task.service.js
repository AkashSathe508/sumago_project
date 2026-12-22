import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  restoreTask,
  getTaskForRestore 
} from "../models/task.model.js";

import { getTaskHistory } from "../models/taskHistory.model.js";

const validPriorities = ["low", "medium", "high", "urgent"];
const validStatuses = ["todo", "in_progress", "review", "completed", "blocked"];

export const addTask = async (taskData) => {
  const { title, created_by, priority, status } = taskData;

  if (!title || !title.trim()) {
    throw new Error("Task title is required");
  }

  if (!created_by) {
    throw new Error("Creator ID is required");
  }

  if (priority && !validPriorities.includes(priority)) {
    throw new Error("Invalid task priority");
  }

  if (status && !validStatuses.includes(status)) {
    throw new Error("Invalid task status");
  }

  return await createTask(taskData);
};

export const fetchAllTasks = async () => {
  return await getAllTasks();
};

export const fetchTaskById = async (id) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  return await getTaskById(id);
};


export const editTask = async (id, taskData, changedBy) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  if (!changedBy) {
    throw new Error("Changed by user ID is required");
  }

  const validPriorities = ["low", "medium", "high", "urgent"];

  const validStatuses = [
    "todo",
    "in_progress",
    "review",
    "completed",
    "blocked",
  ];

  if (
    taskData.priority &&
    !validPriorities.includes(taskData.priority)
  ) {
    throw new Error("Invalid task priority");
  }

  if (
    taskData.status &&
    !validStatuses.includes(taskData.status)
  ) {
    throw new Error("Invalid task status");
  }

  return await updateTask(id, taskData, changedBy);
};

export const removeTask = async (id, deletedBy) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  if (!deletedBy) {
    throw new Error("Deleted by user ID is required");
  }

  return await deleteTask(id, deletedBy);
};

export const changeTaskStatus = async (taskId, status, changedBy) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  if (!status) {
    throw new Error("Status is required");
  }

  if (!changedBy) {
    throw new Error("Changed by user ID is required");
  }

  const allowedStatuses = [
    "todo",
    "in_progress",
    "review",
    "completed",
    "blocked",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid task status");
  }

  return await updateTaskStatus(taskId, status, changedBy);
};

export const fetchTaskHistory = async (taskId) => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  return await getTaskHistory(taskId);
};


export const restoreTaskService = async (id, restoredBy) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  if (!restoredBy) {
    throw new Error("Restored by user ID is required");
  }

  return await restoreTask(id, restoredBy);
};

export const fetchTaskForRestore = async (id) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  return await getTaskForRestore(id);
};

