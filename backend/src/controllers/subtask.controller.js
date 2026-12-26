import {
  addSubtask,
  fetchSubtasksByTaskId,
  fetchAssignedSubtasksByTaskId,
  editSubtask,
  removeSubtask,
  fetchSubtaskById,
} from "../services/subtask.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { fetchProjectById } from "../services/project.service.js";
import {
  canAccessTask,
  canManageTask,
  canUpdateSubtask,
  canViewTask,
  verifyAssigneeEligibility,
} from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

// Create subtask
export const createSubtaskController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");
    const role = req.profile.role;

    const task = await fetchTaskById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    const allowed = await canAccessTask(task, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot create subtasks for this task",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "assigned_to",
      "status",
      "due_date",
    ];
    const body = validateAllowedFields(req.body, allowedFields);

    if (
      role === "employee" &&
      Object.prototype.hasOwnProperty.call(body, "assigned_to") &&
      body.assigned_to !== null
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot assign subtasks",
      });
    }

    if (body.assigned_to !== undefined && body.assigned_to !== null) {
      const project = task.project_id
        ? await fetchProjectById(task.project_id)
        : null;
      await verifyAssigneeEligibility(body.assigned_to, project);
    }

    const subtask = await addSubtask({
      ...body,
      task_id: taskId,
    });

    res.status(201).json({
      success: true,
      message: "Subtask created successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};

// Get subtasks by task ID
export const getSubtasksController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");
    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    const hasParentAccess = await canAccessTask(task, req.profile);
    const hasViewAccess = hasParentAccess || (await canViewTask(task, req.profile));

    if (!hasViewAccess) {
      return res.status(403).json({
        success: false,
        message: "You cannot view subtasks for this task",
      });
    }

    const subtasks = hasParentAccess
      ? await fetchSubtasksByTaskId(taskId)
      : await fetchAssignedSubtasksByTaskId(taskId, req.profile.id);

    res.status(200).json({
      success: true,
      count: subtasks.length,
      data: subtasks,
    });
  } catch (error) {
    next(error);
  }
};

// Update subtask
export const updateSubtaskController = async (req, res, next) => {
  try {
    const subtaskId = assertValidUUID(req.params.id, "subtask ID");
    const role = req.profile.role;

    const subtask = await fetchSubtaskById(subtaskId);
    if (!subtask) {
      return res.status(404).json({
        success: false,
        message: "Subtask not found",
      });
    }

    const parentTask = await fetchTaskById(subtask.task_id);
    if (!parentTask) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    const { allowed, statusOnly } = await canUpdateSubtask(
      subtask,
      parentTask,
      req.profile
    );
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this subtask",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "assigned_to",
      "status",
      "due_date",
    ];
    const body = validateAllowedFields(req.body, allowedFields, {
      requireNonEmpty: true,
    });

    if (statusOnly) {
      const bodyKeys = Object.keys(body);
      if (bodyKeys.length !== 1 || bodyKeys[0] !== "status") {
        return res.status(403).json({
          success: false,
          message: "Subtask assignees can only update the status of their own subtask",
        });
      }
    }

    if (
      role === "employee" &&
      Object.prototype.hasOwnProperty.call(body, "assigned_to")
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot assign subtasks",
      });
    }

    if (body.assigned_to !== undefined && body.assigned_to !== null) {
      const project = parentTask.project_id
        ? await fetchProjectById(parentTask.project_id)
        : null;
      await verifyAssigneeEligibility(body.assigned_to, project);
    }

    const updatedSubtask = await editSubtask(subtaskId, body);

    res.status(200).json({
      success: true,
      message: "Subtask updated successfully",
      data: updatedSubtask,
    });
  } catch (error) {
    next(error);
  }
};

// Delete subtask
export const deleteSubtaskController = async (req, res, next) => {
  try {
    const subtaskId = assertValidUUID(req.params.id, "subtask ID");

    const subtask = await fetchSubtaskById(subtaskId);
    if (!subtask) {
      return res.status(404).json({
        success: false,
        message: "Subtask not found",
      });
    }

    const parentTask = await fetchTaskById(subtask.task_id);
    if (!parentTask) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    if (!["admin", "manager"].includes(req.profile.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admin and Manager can delete subtasks",
      });
    }

    const allowed = await canManageTask(parentTask, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this subtask",
      });
    }

    const deletedSubtask = await removeSubtask(subtaskId);

    res.status(200).json({
      success: true,
      message: "Subtask deleted successfully",
      data: deletedSubtask,
    });
  } catch (error) {
    next(error);
  }
};
