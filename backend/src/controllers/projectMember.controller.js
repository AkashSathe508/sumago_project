
import {
  addMemberToProject,
  fetchProjectMembers,
  removeMemberFromProject,
} from "../services/projectMember.service.js";

import {
  isProjectManager,
  isProjectMember,
  fetchProjectById,
} from "../services/project.service.js";

// Check whether the logged-in user can access this project
const checkProjectAccess = async (projectId, req) => {
  const role = req.profile.role;
  const userId = req.profile.id;

  if (role === "admin") return true;

  if (role === "manager") {
    return await isProjectManager(projectId, userId);
  }

  if (role === "employee") {
    return await isProjectMember(projectId, userId);
  }

  return false;
};


// Add employee to project
export const addProjectMemberController = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { userId } = req.body;

    const project = await fetchProjectById(projectId);

    if (req.profile.role === "manager" &&
        project.manager_id !== req.profile.id) {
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
    const { id: projectId } = req.params;

    await fetchProjectById(projectId);

    const hasAccess = await checkProjectAccess(projectId, req);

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
    const { id: projectId, userId } = req.params;

    const project = await fetchProjectById(projectId);

    if (req.profile.role === "manager" &&
        project.manager_id !== req.profile.id) {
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
