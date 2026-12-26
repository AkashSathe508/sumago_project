import {
  createSubtask,
  getSubtasksByTaskId,
  getAssignedSubtasksByTaskId,
  updateSubtask,
  deleteSubtask,
  getSubtaskById,
} from "../models/subtask.model.js";
import {
  assertValidUUID,
  createHttpError,
  parseStrictDate,
} from "../utils/validation.js";

const VALID_STATUSES = ["todo", "in_progress", "completed", "blocked"];

export const addSubtask = async (data) => {
  const { task_id, title, status, due_date, assigned_to } = data;

  const validTaskId = assertValidUUID(task_id, "task ID");

  if (typeof title !== "string" || !title.trim()) {
    throw createHttpError(400, "Subtask title is required");
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid subtask status");
  }

  if (assigned_to !== undefined && assigned_to !== null) {
    assertValidUUID(assigned_to, "assigned_to");
  }

  const parsedDue =
    due_date !== undefined && due_date !== null
      ? parseStrictDate(due_date, "due_date")
      : null;

  return await createSubtask({
    ...data,
    task_id: validTaskId,
    title: title.trim(),
    due_date: parsedDue,
  });
};

export const fetchSubtasksByTaskId = async (taskId) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  return await getSubtasksByTaskId(validTaskId);
};

export const fetchAssignedSubtasksByTaskId = async (taskId, userId) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validUserId = assertValidUUID(userId, "user ID");
  return await getAssignedSubtasksByTaskId(validTaskId, validUserId);
};

export const editSubtask = async (id, data) => {
  const validId = assertValidUUID(id, "subtask ID");

  if (
    Object.prototype.hasOwnProperty.call(data, "title") &&
    (typeof data.title !== "string" || !data.title.trim())
  ) {
    throw createHttpError(400, "Subtask title cannot be empty");
  }

  if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
    throw createHttpError(400, "Invalid subtask status");
  }

  if (data.assigned_to !== undefined && data.assigned_to !== null) {
    assertValidUUID(data.assigned_to, "assigned_to");
  }

  const sanitized = { ...data };
  if (typeof sanitized.title === "string") {
    sanitized.title = sanitized.title.trim();
  }

  if (sanitized.due_date !== undefined && sanitized.due_date !== null) {
    sanitized.due_date = parseStrictDate(sanitized.due_date, "due_date");
  }

  return await updateSubtask(validId, sanitized);
};

export const removeSubtask = async (id) => {
  const validId = assertValidUUID(id, "subtask ID");
  return await deleteSubtask(validId);
};

export const fetchSubtaskById = async (id) => {
  const validId = assertValidUUID(id, "subtask ID");
  return await getSubtaskById(validId);
};
