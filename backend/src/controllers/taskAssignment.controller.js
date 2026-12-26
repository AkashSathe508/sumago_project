import { assignTaskToUser } from "../services/taskAssignment.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { fetchProjectById } from "../services/project.service.js";
import {
  canManageTask,
  verifyAssigneeEligibility,
} from "../utils/authorization.js";
import { notifyTaskAssigned } from "../services/notification.service.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

export const assignTaskController = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const taskId = assertValidUUID(req.params.id, "task ID");
    const body = validateAllowedFields(req.body, ["assigned_to"], {
      requireNonEmpty: true,
    });
    const assignedTo = assertValidUUID(body.assigned_to, "assigned_to");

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
        message: "You can assign tasks only in projects you manage",
      });
    }

    const project = existingTask.project_id
      ? await fetchProjectById(existingTask.project_id)
      : null;

    await verifyAssigneeEligibility(assignedTo, project);

    const task = await assignTaskToUser(taskId, assignedTo, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await notifyTaskAssigned(task, userId);

    res.status(200).json({
      success: true,
      message: "Task assigned successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};
