import {
  addSubtask,
  fetchSubtasksByTaskId,
  editSubtask,
  removeSubtask,
  fetchSubtaskById
} from "../services/subtask.service.js";

import { fetchTaskById } from "../services/task.service.js";
import { isProjectManager } from "../services/project.service.js";

const checkParentTaskAccess = async (task, req) => {
  const role = req.profile.role;
  const userId = req.profile.id;

  if (role === "admin") {
    return true;
  }

  if (role === "manager") {
    return await isProjectManager(task.project_id, userId);
  }

  if (role === "employee") {
    return task.assigned_to === userId;
  }

  return false;
};


// Create subtask

export const createSubtaskController = async (req, res, next) => {
  try {
    const task = await fetchTaskById(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    const allowed = await checkParentTaskAccess(task, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot create subtasks for this task",
      });
    }

    const subtask = await addSubtask({
      ...req.body,
      task_id: req.params.taskId,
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
    const task = await fetchTaskById(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Parent task not found",
      });
    }

    const allowed = await checkParentTaskAccess(task, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view subtasks for this task",
      });
    }

    const subtasks = await fetchSubtasksByTaskId(req.params.taskId);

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
    const subtaskId = req.params.id;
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

    const allowed = await checkParentTaskAccess(parentTask, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this subtask",
      });
    }

    // Employees cannot change subtask assignment
    if (
      role === "employee" &&
      Object.prototype.hasOwnProperty.call(req.body, "assigned_to")
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot assign subtasks",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "assigned_to",
      "status",
      "due_date",
    ];

    const invalidFields = Object.keys(req.body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid fields provided",
        invalidFields,
      });
    }

    const updatedSubtask = await editSubtask(subtaskId, req.body);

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
    const subtaskId = req.params.id;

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

    const allowed = await checkParentTaskAccess(parentTask, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this subtask",
      });
    }

    // Only Admin and Manager can delete subtasks
    if (!["admin", "manager"].includes(req.profile.role)) {
      return res.status(403).json({
        success: false,
        message: "Only Admin and Manager can delete subtasks",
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
