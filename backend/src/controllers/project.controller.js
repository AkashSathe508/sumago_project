import {
  fetchAllProjects,
  addProject,
  fetchProjectById,
  removeProjectById,
  editProject,
} from "../services/project.service.js";
import {
  canAccessProject,
  verifyProfileWithRoles,
} from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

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
    const role = req.profile.role;
    const userId = req.profile.id;

    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot create projects",
      });
    }

    const allowedFields = [
      "project_name",
      "description",
      "manager_id",
      "status",
      "start_date",
      "end_date",
    ];
    const body = validateAllowedFields(req.body, allowedFields);

    let managerId = body.manager_id ?? null;

    if (role === "manager") {
      if (
        Object.prototype.hasOwnProperty.call(body, "manager_id") &&
        body.manager_id !== null &&
        body.manager_id !== userId
      ) {
        return res.status(403).json({
          success: false,
          message: "Managers can only create projects assigned to themselves",
        });
      }
      managerId = userId;
    } else if (managerId) {
      await verifyProfileWithRoles(managerId, ["admin", "manager"], "manager_id");
    }

    const project = await addProject({
      ...body,
      manager_id: managerId,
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
    const projectId = assertValidUUID(req.params.id, "project ID");
    const project = await fetchProjectById(projectId);

    const allowed = await canAccessProject(project, req.profile);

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

// Update project
export const updateProjectController = async (req, res, next) => {
  try {
    const projectId = assertValidUUID(req.params.id, "project ID");
    const role = req.profile.role;
    const userId = req.profile.id;

    // Only Admin and Manager can update projects
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot update projects",
      });
    }

    const existingProject = await fetchProjectById(projectId);

    if (role === "manager") {
      if (existingProject.manager_id !== userId) {
        return res.status(403).json({
          success: false,
          message: "You can update only projects you manage",
        });
      }

      if (
        req.body &&
        typeof req.body === "object" &&
        Object.prototype.hasOwnProperty.call(req.body, "manager_id")
      ) {
        return res.status(403).json({
          success: false,
          message: "Managers cannot change project ownership",
        });
      }
    } else if (
      req.body &&
      typeof req.body === "object" &&
      req.body.manager_id !== undefined &&
      req.body.manager_id !== null
    ) {
      await verifyProfileWithRoles(
        req.body.manager_id,
        ["admin", "manager"],
        "manager_id"
      );
    }

    const project = await editProject(projectId, req.body, existingProject);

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
    const projectId = assertValidUUID(req.params.id, "project ID");
    const role = req.profile.role;
    const userId = req.profile.id;

    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot delete projects",
      });
    }

    const existingProject = await fetchProjectById(projectId);

    if (role === "manager" && existingProject.manager_id !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can delete only projects you manage",
      });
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
