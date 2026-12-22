
import {
  fetchKanbanBoard,
  updateKanbanTaskStatus,
} from "../services/kanban.service.js";

import { fetchProjectById } from "../services/project.service.js";
import {
  isProjectManager,
  isProjectMember,
} from "../services/project.service.js";

import { fetchTaskById } from "../services/task.service.js";


const checkProjectAccess = async (project, req) => {
  const role = req.profile.role;
  const userId = req.profile.id;

  if (role === "admin") return true;

  if (role === "manager") {
    return await isProjectManager(project.id, userId);
  }

  if (role === "employee") {
    return await isProjectMember(project.id, userId);
  }

  return false;
};


export const getKanbanBoardController = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;

    const project = await fetchProjectById(projectId);

    const allowed = await checkProjectAccess(project, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this Kanban board",
      });
    }

    const board = await fetchKanbanBoard(projectId);

    res.status(200).json({
      success: true,
      message: "Kanban board retrieved successfully",
      data: board,
    });
  } catch (error) {
    next(error);
  }
};


// Move task between Kanban columns

export const moveKanbanTaskController = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Retrieve task
    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Retrieve active parent project
    const project = await fetchProjectById(task.project_id);

    let allowed = false;

    if (role === "admin") {
      allowed = true;
    } else if (role === "manager") {
      allowed = await isProjectManager(project.id, userId);
    } else if (role === "employee") {
      const isMember = await isProjectMember(project.id, userId);

      allowed = isMember && task.assigned_to === userId;
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to move this task",
      });
    }

    const updatedTask = await updateKanbanTaskStatus(taskId, status);

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task moved successfully",
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};
