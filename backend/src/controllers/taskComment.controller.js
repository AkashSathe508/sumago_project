import {
  addTaskComment,
  fetchTaskComments,
} from "../services/taskComment.service.js";

// Add comment
export const createTaskCommentController = async (req, res, next) => {
  try {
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