import {
  addMemberToProject,
  fetchProjectMembers,
  removeMemberFromProject,
} from "../services/projectMember.service.js";
import { fetchProjectById } from "../services/project.service.js";
import { canAccessProject } from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

// Add employee to project
export const addProjectMemberController = async (req, res, next) => {
  try {
    const projectId = assertValidUUID(req.params.id, "project ID");
    const body = validateAllowedFields(req.body, ["userId"], {
      requireNonEmpty: true,
    });
    const userId = assertValidUUID(body.userId, "user ID");

    const project = await fetchProjectById(projectId);

    if (
      req.profile.role === "manager" &&
      project.manager_id !== req.profile.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only manage members of your own projects",
      });
    }

    const member = await addMemberToProject(projectId, userId);

    res.status(201).json({
      success: true,
      message: "Project member added successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

// Get project members
export const getProjectMembersController = async (req, res, next) => {
  try {
    const projectId = assertValidUUID(req.params.id, "project ID");
    const project = await fetchProjectById(projectId);

    const hasAccess = await canAccessProject(project, req.profile);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these project members",
      });
    }

    const members = await fetchProjectMembers(projectId);

    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

// Remove employee from project
export const removeProjectMemberController = async (req, res, next) => {
  try {
    const projectId = assertValidUUID(req.params.id, "project ID");
    const userId = assertValidUUID(req.params.userId, "user ID");

    const project = await fetchProjectById(projectId);

    if (
      req.profile.role === "manager" &&
      project.manager_id !== req.profile.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only manage members of your own projects",
      });
    }

    const member = await removeMemberFromProject(projectId, userId);

    res.status(200).json({
      success: true,
      message: "Project member removed successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
};
