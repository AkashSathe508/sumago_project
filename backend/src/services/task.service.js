import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  restoreTask,
  getTaskForRestore,
} from "../models/task.model.js";
import { getTaskHistory } from "../models/taskHistory.model.js";
import {
  assertValidUUID,
  createHttpError,
  formatDateOnly,
  parseNonNegativeNumber,
  parseStrictDate,
} from "../utils/validation.js";

export const VALID_TASK_PRIORITIES = ["low", "medium", "high", "urgent"];
export const VALID_TASK_STATUSES = [
  "todo",
  "in_progress",
  "review",
  "completed",
  "blocked",
];
export const VALID_TASK_SOURCES = ["manual", "meeting", "field"];

/**
 * Enforce that only a manager or admin can move a task from review to completed.
 */
export const assertCanTransitionTaskStatus = (existingTask, nextStatus, profile) => {
  if (
    existingTask &&
    existingTask.status === "review" &&
    nextStatus === "completed" &&
    !["admin", "manager"].includes(profile?.role)
  ) {
    throw createHttpError(
      403,
      "Only a manager or admin can move a task from review to completed"
    );
  }
};

export const addTask = async (taskData) => {
  const {
    title,
    created_by,
    priority,
    status,
    start_date,
    due_date,
    project_id,
    assigned_to,
    estimated_hours,
    source,
  } = taskData;

  if (typeof title !== "string" || !title.trim()) {
    throw createHttpError(400, "Task title is required");
  }

  if (!created_by) {
    throw createHttpError(400, "Creator ID is required");
  }

  if (priority !== undefined && !VALID_TASK_PRIORITIES.includes(priority)) {
    throw createHttpError(400, "Invalid task priority");
  }

  if (status !== undefined && !VALID_TASK_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid task status");
  }

  const effectiveSource = source === undefined ? "manual" : source;
  if (!VALID_TASK_SOURCES.includes(effectiveSource)) {
    throw createHttpError(
      400,
      "Invalid task source. Use manual, meeting, or field"
    );
  }

  let parsedEstimatedHours = null;
  if (estimated_hours !== undefined && estimated_hours !== null) {
    parsedEstimatedHours = parseNonNegativeNumber(
      estimated_hours,
      "estimated_hours"
    );
  }

  if (project_id !== undefined && project_id !== null) {
    assertValidUUID(project_id, "project ID");
  }

  if (assigned_to !== undefined && assigned_to !== null) {
    assertValidUUID(assigned_to, "assigned_to");
  }

  const parsedStart =
    start_date !== undefined && start_date !== null
      ? parseStrictDate(start_date, "start_date")
      : null;

  const parsedDue =
    due_date !== undefined && due_date !== null
      ? parseStrictDate(due_date, "due_date")
      : null;

  if (parsedStart && parsedDue && parsedStart > parsedDue) {
    throw createHttpError(400, "Start date cannot be after due date");
  }

  return await createTask({
    ...taskData,
    title: title.trim(),
    start_date: parsedStart,
    due_date: parsedDue,
    estimated_hours: parsedEstimatedHours,
    source: effectiveSource,
  });
};

export const fetchAllTasks = async (userId, role) => {
  return await getAllTasks(userId, role);
};

export const fetchTaskById = async (id) => {
  const validId = assertValidUUID(id, "task ID");
  return await getTaskById(validId);
};

export const editTask = async (id, taskData, changedBy, existingTask = null) => {
  const validId = assertValidUUID(id, "task ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  if (
    Object.prototype.hasOwnProperty.call(taskData, "title") &&
    (typeof taskData.title !== "string" || !taskData.title.trim())
  ) {
    throw createHttpError(400, "Task title cannot be empty");
  }

  if (
    taskData.priority !== undefined &&
    !VALID_TASK_PRIORITIES.includes(taskData.priority)
  ) {
    throw createHttpError(400, "Invalid task priority");
  }

  if (
    taskData.status !== undefined &&
    !VALID_TASK_STATUSES.includes(taskData.status)
  ) {
    throw createHttpError(400, "Invalid task status");
  }

  if (
    taskData.source !== undefined &&
    !VALID_TASK_SOURCES.includes(taskData.source)
  ) {
    throw createHttpError(
      400,
      "Invalid task source. Use manual, meeting, or field"
    );
  }

  const sanitized = { ...taskData };
  if (typeof sanitized.title === "string") {
    sanitized.title = sanitized.title.trim();
  }

  if (
    sanitized.estimated_hours !== undefined &&
    sanitized.estimated_hours !== null
  ) {
    sanitized.estimated_hours = parseNonNegativeNumber(
      sanitized.estimated_hours,
      "estimated_hours"
    );
  }

  if (sanitized.start_date !== undefined && sanitized.start_date !== null) {
    sanitized.start_date = parseStrictDate(sanitized.start_date, "start_date");
  }

  if (sanitized.due_date !== undefined && sanitized.due_date !== null) {
    sanitized.due_date = parseStrictDate(sanitized.due_date, "due_date");
  }

  const current = existingTask || (await fetchTaskById(validId));
  if (current) {
    const effectiveStart =
      sanitized.start_date !== undefined
        ? sanitized.start_date
        : formatDateOnly(current.start_date);
    const effectiveDue =
      sanitized.due_date !== undefined
        ? sanitized.due_date
        : formatDateOnly(current.due_date);

    if (effectiveStart && effectiveDue && effectiveStart > effectiveDue) {
      throw createHttpError(400, "Start date cannot be after due date");
    }
  }

  return await updateTask(validId, sanitized, validChangedBy);
};

export const removeTask = async (id, deletedBy) => {
  const validId = assertValidUUID(id, "task ID");
  const validDeletedBy = assertValidUUID(deletedBy, "deletedBy user ID");

  return await deleteTask(validId, validDeletedBy);
};

export const changeTaskStatus = async (taskId, status, changedBy) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  if (!status || !VALID_TASK_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid task status");
  }

  return await updateTaskStatus(validTaskId, status, validChangedBy);
};

export const fetchTaskHistory = async (taskId) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  return await getTaskHistory(validTaskId);
};

export const restoreTaskService = async (id, restoredBy) => {
  const validId = assertValidUUID(id, "task ID");
  const validRestoredBy = assertValidUUID(restoredBy, "restoredBy user ID");

  return await restoreTask(validId, validRestoredBy);
};

export const fetchTaskForRestore = async (id) => {
  const validId = assertValidUUID(id, "task ID");
  return await getTaskForRestore(validId);
};
