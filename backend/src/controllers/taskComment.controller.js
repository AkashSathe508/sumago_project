import {
  addTaskComment,
  fetchTaskComments,
} from "../services/taskComment.service.js";

import { fetchTaskById } from "../services/task.service.js";
import { isProjectManager } from "../services/project.service.js";

// Add comment

export const createTaskCommentController = async (req, res, next) => {
  try {
    const task = await fetchTaskById(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this task",
      });
    }

    const comment = await addTaskComment({
      ...req.body,
      task_id: req.params.taskId,
      user_id: req.profile.id,
    });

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
    const task = await fetchTaskById(req.params.taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view comments on this task",
      });
    }

    const comments = await fetchTaskComments(req.params.taskId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};



const checkTaskAccess = async (task, req) => {
  const role = req.profile.role;
  const userId = req.profile.id;

  if (role === "admin") return true;

  if (role === "manager") {
    return await isProjectManager(task.project_id, userId);
  }

  if (role === "employee") {
    return task.assigned_to === userId;
  }

  return false;
};
