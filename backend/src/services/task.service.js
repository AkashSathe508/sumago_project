import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} from "../models/task.model.js";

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

export const editTask = async (id, taskData) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  const validPriorities = ["low", "medium", "high", "urgent"];
  const validStatuses = ["todo", "in_progress", "review", "completed", "blocked"];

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

  return await updateTask(id, taskData);
};

export const removeTask = async (id) => {
  if (!id) {
    throw new Error("Task ID is required");
  }

  return await deleteTask(id);
};

export const changeTaskStatus = async (taskId, status) => {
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

  return await updateTaskStatus(taskId, status);
};
