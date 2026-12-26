import {
  addTask,
  fetchAllTasks,
  fetchTaskById,
  editTask,
  removeTask,
  changeTaskStatus,
  fetchTaskHistory,
  restoreTaskService,
  fetchTaskForRestore,
  assertCanTransitionTaskStatus,
} from "../services/task.service.js";
import { fetchProjectById, isProjectMember } from "../services/project.service.js";
import {
  canAccessTask,
  canManageTask,
  canViewTask,
  verifyAssigneeEligibility,
} from "../utils/authorization.js";
import { notifyTaskAssigned } from "../services/notification.service.js";
import {
  assertValidUUID,
  createHttpError,
  validateAllowedFields,
} from "../utils/validation.js";

// Create task
export const createTaskController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const userId = req.profile.id;

    const allowedFields = [
      "project_id",
      "title",
      "description",
      "assigned_to",
      "priority",
      "status",
      "start_date",
      "due_date",
      "estimated_hours",
      "source",
    ];
    const body = validateAllowedFields(req.body, allowedFields);

    if (role === "employee") {
      if (
        Object.prototype.hasOwnProperty.call(body, "assigned_to") &&
        body.assigned_to !== null
      ) {
        return res.status(403).json({
          success: false,
          message: "Employees cannot assign tasks",
        });
      }

      if (body.priority === "urgent") {
        return res.status(403).json({
          success: false,
          message: "Employees cannot create urgent-priority tasks",
        });
      }
    }

    if (body.status !== undefined) {
      assertCanTransitionTaskStatus(null, body.status, req.profile);
    }

    let project = null;
    if (body.project_id !== undefined && body.project_id !== null) {
      const projectId = assertValidUUID(body.project_id, "project ID");
      project = await fetchProjectById(projectId);

      if (role === "manager" && project.manager_id !== userId) {
        return res.status(403).json({
          success: false,
          message: "You can only create tasks in projects you manage",
        });
      }

      if (role === "employee") {
        const isMember = await isProjectMember(project.id, userId);
        if (!isMember) {
          return res.status(403).json({
            success: false,
            message: "You can only create tasks in projects you are a member of",
          });
        }
      }
    } else if (role !== "admin") {
      throw createHttpError(400, "Project ID is required");
    }

    let assignedTo = body.assigned_to ?? null;
    if (role === "employee") {
      // Employees only have access to tasks assigned to them.
      assignedTo = userId;
    } else if (assignedTo !== null) {
      await verifyAssigneeEligibility(assignedTo, project);
    }

    const taskData = {
      project_id: project ? project.id : null,
      title: body.title,
      description: body.description,
      assigned_to: assignedTo,
      priority: body.priority,
      status: body.status,
      start_date: body.start_date,
      due_date: body.due_date,
      estimated_hours: body.estimated_hours,
      source: body.source,
      created_by: userId,
    };

    const task = await addTask(taskData);

    await notifyTaskAssigned(task, userId);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Get all tasks
export const getAllTasksController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const userId = req.profile.id;

    const tasks = await fetchAllTasks(userId, role);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// Get task by ID
export const getTaskByIdController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.id, "task ID");
    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await canViewTask(task, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this task",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Update task
export const updateTaskController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const taskId = assertValidUUID(req.params.id, "task ID");
    const userId = req.profile.id;

    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await canAccessTask(existingTask, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this task",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "assigned_to",
      "priority",
      "status",
      "start_date",
      "due_date",
      "estimated_hours",
      "source",
    ];
    const body = validateAllowedFields(req.body, allowedFields, {
      requireNonEmpty: true,
    });

    if (body.status !== undefined) {
      assertCanTransitionTaskStatus(existingTask, body.status, req.profile);
    }

    if (
      role === "employee" &&
      ["priority", "assigned_to"].some((field) =>
        Object.prototype.hasOwnProperty.call(body, field)
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot change task priority or assignment",
      });
    }

    if (body.assigned_to !== undefined && body.assigned_to !== null) {
      const project = existingTask.project_id
        ? await fetchProjectById(existingTask.project_id)
        : null;
      await verifyAssigneeEligibility(body.assigned_to, project);
    }

    const task = await editTask(taskId, body, userId, existingTask);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (
      task.assigned_to &&
      task.assigned_to !== existingTask.assigned_to
    ) {
      await notifyTaskAssigned(task, userId);
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Delete task
export const deleteTaskController = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const taskId = assertValidUUID(req.params.id, "task ID");

    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await canManageTask(existingTask, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You can delete tasks only in projects you manage",
      });
    }

    const task = await removeTask(taskId, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Update task status
export const updateTaskStatusController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.id, "task ID");
    const userId = req.profile.id;

    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await canAccessTask(existingTask, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this task status",
      });
    }

    const body = validateAllowedFields(req.body, ["status"], {
      requireNonEmpty: true,
    });

    assertCanTransitionTaskStatus(existingTask, body.status, req.profile);

    const task = await changeTaskStatus(taskId, body.status, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Get task history
export const getTaskHistoryController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.id, "task ID");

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
        message: "You are not authorized to access history for this task",
      });
    }

    const history = await fetchTaskHistory(taskId);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

// Restore deleted task
export const restoreTaskController = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const taskId = assertValidUUID(req.params.id, "task ID");

    const existingTask = await fetchTaskForRestore(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Deleted task not found",
      });
    }

    const allowed = await canManageTask(existingTask, req.profile);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You can restore tasks only in projects you manage",
      });
    }

    const task = await restoreTaskService(taskId, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or already restored",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task restored successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};
