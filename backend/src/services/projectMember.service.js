
import {
  addProjectMember,
  getProjectMembers,
  removeProjectMember,
  getProfileById,
} from "../models/project.model.js";

import { fetchProjectById } from "./project.service.js";

export const addMemberToProject = async (projectId, userId) => {
  if (!projectId || !userId) {
    const error = new Error("Project ID and User ID are required");
    error.statusCode = 400;
    throw error;
  }

  // Verify that the project exists and is active
  await fetchProjectById(projectId);

  // Verify that the user exists
  const profile = await getProfileById(userId);

  if (!profile) {
    const error = new Error("User profile not found");
    error.statusCode = 404;
    throw error;
  }

  // Only employees can be added as project members
  if (profile.role !== "employee") {
    const error = new Error("Only employees can be added as project members");
    error.statusCode = 400;
    throw error;
  }

  const member = await addProjectMember(projectId, userId);

  if (!member) {
    const error = new Error("User is already a member of this project");
    error.statusCode = 409;
    throw error;
  }

  return member;
};


export const fetchProjectMembers = async (projectId) => {
  if (!projectId) {
    const error = new Error("Project ID is required");
    error.statusCode = 400;
    throw error;
  }

  await fetchProjectById(projectId);

  return await getProjectMembers(projectId);
};


export const removeMemberFromProject = async (projectId, userId) => {
  if (!projectId || !userId) {
    const error = new Error("Project ID and User ID are required");
    error.statusCode = 400;
    throw error;
  }

  await fetchProjectById(projectId);

  const member = await removeProjectMember(projectId, userId);

  if (!member) {
    const error = new Error("Project member not found");
    error.statusCode = 404;
    throw error;
  }

  return member;
};
