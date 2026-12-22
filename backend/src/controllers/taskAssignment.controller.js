import { assignTaskToUser } from "../services/taskAssignment.service.js";

export const assignTaskController = async (req, res, next) => {
  try {
    const task = await assignTaskToUser(
        req.params.id,
        req.body.assigned_to,
        req.profile.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task assigned successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};