
import { getAllProjects } from "../models/project.model.js";
import { createProject as insertProject } from "../models/project.model.js";
import { getProjectById as findProjectById } from "../models/project.model.js";
import { deleteProject as removeProject } from "../models/project.model.js";
import { updateProject as modifyProject } from "../models/project.model.js";
import { checkProjectMembership } from "../models/project.model.js";




export const fetchAllProjects = async (userId, role) => {
  return await getAllProjects(userId, role);
};

export const addProject = async (projectData) => {
    if (!projectData.project_name?.trim()) {
        const error = new Error("Project name is required");
        error.statusCode = 400;
        throw error;
    }

    return await insertProject(projectData);
};


export const fetchProjectById = async (id) => {
    const project = await findProjectById(id);

    if (!project) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return project;
};

export const removeProjectById = async (id) => {
  if (!id) {
    const error = new Error("Project ID is required");
    error.statusCode = 400;
    throw error;
  }

  const project = await removeProject(id);

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = 404;
    throw error;
  }

  return project;
};


export const editProject = async (id, projectData) => {
  if (!id) {
    throw new Error("Project ID is required");
  }

  const allowedFields = [
    "project_name",
    "description",
    "status",
    "start_date",
    "end_date",
  ];

  const invalidFields = Object.keys(projectData).filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    const error = new Error("Invalid project fields provided");
    error.statusCode = 400;
    error.invalidFields = invalidFields;
    throw error;
  }

  if (Object.keys(projectData).length === 0) {
    const error = new Error("At least one field is required");
    error.statusCode = 400;
    throw error;
  }

  const project = await modifyProject(id, projectData);

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = 404;
    throw error;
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


