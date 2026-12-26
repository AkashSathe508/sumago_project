import {
  handleTaskTimer,
  addManualTimeLog,
  fetchTaskTimeLogs,
} from "../services/timeLog.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { canAccessTask, canViewTask } from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

export const taskTimerController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.id, "task ID");
    const body = validateAllowedFields(req.body, ["action"], {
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
        message: "You are not authorized to track time on this task",
      });
    }

    const log = await handleTaskTimer(taskId, req.profile.id, body.action);

    res.status(body.action === "start" ? 201 : 200).json({
      success: true,
      message:
        body.action === "start"
          ? "Timer started successfully"
          : "Timer stopped successfully",
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

export const createManualTimeLogController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");
    const body = validateAllowedFields(
      req.body,
      ["minutes", "start_time", "end_time"],
      { requireNonEmpty: true }
    );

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
        message: "You are not authorized to log time on this task",
      });
    }

    const log = await addManualTimeLog(taskId, req.profile.id, body);

    res.status(201).json({
      success: true,
      message: "Time logged successfully",
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskTimeLogsController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");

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
        message: "You are not authorized to view time logs for this task",
      });
    }

    const { logs, total_minutes, actual_hours } = await fetchTaskTimeLogs(taskId);

    res.status(200).json({
      success: true,
      count: logs.length,
      total_minutes,
      actual_hours,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};
