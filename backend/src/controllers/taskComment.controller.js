import {
  addTaskComment,
  fetchTaskComments,
} from "../services/taskComment.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { notifyTaskCommentAndMentions } from "../services/notification.service.js";
import { canAccessTask } from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

// Add comment
export const createTaskCommentController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");
    const body = validateAllowedFields(req.body, ["comment"], {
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
        message: "You cannot comment on this task",
      });
    }

    const comment = await addTaskComment({
      comment: body.comment,
      task_id: taskId,
      user_id: req.profile.id,
    });

    await notifyTaskCommentAndMentions(task, comment.comment, req.profile);

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

// Get comments
export const getTaskCommentsController = async (req, res, next) => {
  try {
    const taskId = assertValidUUID(req.params.taskId, "task ID");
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
        message: "You cannot view comments on this task",
      });
    }

    const comments = await fetchTaskComments(taskId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};
