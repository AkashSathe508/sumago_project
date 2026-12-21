import {
  createTask,
  getAllTasks,
  getTaskById,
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