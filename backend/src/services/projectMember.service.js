
import {
  addProjectMember,
  getProjectMembers,
  removeProjectMember,
  getProfileById,
} from "../models/project.model.js";

import { fetchProjectById } from "./project.service.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const addMemberToProject = async (projectId, userId) => {
  const validProjectId = assertValidUUID(projectId, "project ID");
  const validUserId = assertValidUUID(userId, "user ID");

  // Verify that the project exists and is active
  await fetchProjectById(validProjectId);

  // Verify that the user exists
  const profile = await getProfileById(validUserId);

  if (!profile) {
    throw createHttpError(404, "User profile not found");
  }

  // Only employees can be added as project members
  if (profile.role !== "employee") {
    throw createHttpError(400, "Only employees can be added as project members");
  }

  const member = await addProjectMember(validProjectId, validUserId);

  if (!member) {
    throw createHttpError(409, "User is already a member of this project");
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
