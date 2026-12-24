import {
  getAllProjects,
  createProject as insertProject,
  getProjectById as findProjectById,
  deleteProject as removeProject,
  updateProject as modifyProject,
  checkProjectMembership,
} from "../models/project.model.js";
import {
  assertValidUUID,
  createHttpError,
  formatDateOnly,
  parseStrictDate,
  validateAllowedFields,
} from "../utils/validation.js";

const VALID_PROJECT_STATUSES = ["active", "completed", "on_hold"];

export const fetchAllProjects = async (userId, role) => {
  return await getAllProjects(userId, role);
};

export const addProject = async (projectData) => {
  if (
    typeof projectData.project_name !== "string" ||
    !projectData.project_name.trim()
  ) {
    throw createHttpError(400, "Project name is required");
  }

  if (
    projectData.status !== undefined &&
    !VALID_PROJECT_STATUSES.includes(projectData.status)
  ) {
    throw createHttpError(
      400,
      "Invalid project status. Use active, completed, or on_hold"
    );
  }

  const startDate =
    projectData.start_date !== undefined && projectData.start_date !== null
      ? parseStrictDate(projectData.start_date, "start_date")
      : null;

  const endDate =
    projectData.end_date !== undefined && projectData.end_date !== null
      ? parseStrictDate(projectData.end_date, "end_date")
      : null;

  if (startDate && endDate && startDate > endDate) {
    throw createHttpError(400, "Start date cannot be after end date");
  }

  return await insertProject({
    ...projectData,
    project_name: projectData.project_name.trim(),
    start_date: startDate,
    end_date: endDate,
  });
};

export const fetchProjectById = async (id) => {
  const validId = assertValidUUID(id, "project ID");
  const project = await findProjectById(validId);

  if (!project) {
    throw createHttpError(404, "Project not found");
  }

  return project;
};

export const removeProjectById = async (id) => {
  const validId = assertValidUUID(id, "project ID");
  const project = await removeProject(validId);

  if (!project) {
    throw createHttpError(404, "Project not found");
  }

  return project;
};

export const editProject = async (id, projectData, existingProject = null) => {
  const validId = assertValidUUID(id, "project ID");

  const allowedFields = [
    "project_name",
    "description",
    "manager_id",
    "status",
    "start_date",
    "end_date",
  ];

  const body = validateAllowedFields(projectData, allowedFields, {
    requireNonEmpty: true,
  });

  if (
    Object.prototype.hasOwnProperty.call(body, "project_name") &&
    (typeof body.project_name !== "string" || !body.project_name.trim())
  ) {
    throw createHttpError(400, "Project name cannot be empty");
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "status") &&
    !VALID_PROJECT_STATUSES.includes(body.status)
  ) {
    throw createHttpError(
      400,
      "Invalid project status. Use active, completed, or on_hold"
    );
  }

  const sanitized = { ...body };
  if (typeof sanitized.project_name === "string") {
    sanitized.project_name = sanitized.project_name.trim();
  }

  if (sanitized.start_date !== undefined && sanitized.start_date !== null) {
    sanitized.start_date = parseStrictDate(sanitized.start_date, "start_date");
  }

  if (sanitized.end_date !== undefined && sanitized.end_date !== null) {
    sanitized.end_date = parseStrictDate(sanitized.end_date, "end_date");
  }

  const current = existingProject || (await fetchProjectById(validId));
  const effectiveStart =
    sanitized.start_date !== undefined
      ? sanitized.start_date
      : formatDateOnly(current.start_date);
  const effectiveEnd =
    sanitized.end_date !== undefined
      ? sanitized.end_date
      : formatDateOnly(current.end_date);

  if (effectiveStart && effectiveEnd && effectiveStart > effectiveEnd) {
    throw createHttpError(400, "Start date cannot be after end date");
  }

  const project = await modifyProject(validId, sanitized);

  if (!project) {
    throw createHttpError(404, "Project not found");
  }

  return project;
};

export const isProjectManager = async (projectId, userId) => {
  if (!projectId || !userId) {
    return false;
  }

  const project = await findProjectById(projectId);
  if (!project) {
    return false;
  }

  return project.manager_id === userId;
};

export const isProjectMember = async (projectId, userId) => {
  if (!projectId || !userId) {
    return false;
  }

  return await checkProjectMembership(projectId, userId);
};
