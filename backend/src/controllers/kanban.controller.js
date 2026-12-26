import {
  fetchKanbanBoard,
  updateKanbanTaskStatus,
} from "../services/kanban.service.js";
import { fetchProjectById } from "../services/project.service.js";
import {
  assertCanTransitionTaskStatus,
  fetchTaskById,
} from "../services/task.service.js";
import { canAccessProject, canAccessTask } from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

export const getKanbanBoardController = async (req, res, next) => {
  try {
    const projectId = assertValidUUID(req.params.projectId, "project ID");
    const project = await fetchProjectById(projectId);

    const allowed = await canAccessProject(project, req.profile);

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
    const taskId = assertValidUUID(
      req.params.taskId || req.params.id,
      "task ID"
    );
    const body = validateAllowedFields(req.body, ["status"], {
      requireNonEmpty: true,
    });

    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await canAccessTask(task, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to move this task",
      });
    }

    assertCanTransitionTaskStatus(task, body.status, req.profile);

    const updatedTask = await updateKanbanTaskStatus(
      taskId,
      body.status,
      req.profile.id
    );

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
