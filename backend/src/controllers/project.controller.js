
import {
  fetchAllProjects,
  addProject,
  fetchProjectById,
  removeProjectById,
  editProject,
} from "../services/project.service.js";

import {
  isProjectManager,
  isProjectMember,
} from "../services/project.service.js";

// Get projects based on user role
export const getProjects = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const role = req.profile.role;

    const projects = await fetchAllProjects(userId, role);

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// Create project
export const createProjectController = async (req, res, next) => {
  try {
    const project = await addProject({
      ...req.body,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// Get individual project

export const getProjectByIdController = async (req, res, next) => {
  try {
    const project = await fetchProjectById(req.params.id);

    const role = req.profile.role;
    const userId = req.profile.id;

    let allowed = false;

    if (role === "admin") {
      allowed = true;
    } else if (role === "manager") {
      allowed = await isProjectManager(project.id, userId);
    } else if (role === "employee") {
      allowed = await isProjectMember(project.id, userId);
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this project",
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};



export const updateProjectController = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Only Admin and Manager can update projects
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot update projects",
      });
    }

    // Check whether project exists
    const existingProject = await fetchProjectById(projectId);

    // Manager can update only projects they manage
    if (role === "manager") {
      const allowed = await isProjectManager(projectId, userId);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can update only projects you manage",
        });
      }

      // Manager cannot transfer project ownership
      if (Object.prototype.hasOwnProperty.call(req.body, "manager_id")) {
        return res.status(403).json({
          success: false,
          message: "Managers cannot change project ownership",
        });
      }
    }

    const project = await editProject(projectId, req.body);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// Delete project

export const deleteProjectController = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Only Admin and Manager can delete projects
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot delete projects",
      });
    }

    // Verify project exists
    const existingProject = await fetchProjectById(projectId);

    // Manager can delete only projects they manage
    if (role === "manager") {
      const allowed = await isProjectManager(projectId, userId);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can delete only projects you manage",
        });
      }
    }

    await removeProjectById(projectId);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
