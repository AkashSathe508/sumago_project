
import { assignTaskToUser } from "../services/taskAssignment.service.js";
import { fetchTaskById } from "../services/task.service.js";
import { isProjectManager } from "../services/project.service.js";

export const assignTaskController = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const role = req.profile.role;
    const taskId = req.params.id;

    // Retrieve task
    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can assign tasks only in managed projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        existingTask.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can assign tasks only in projects you manage",
        });
      }
    }

    const task = await assignTaskToUser(
      taskId,
      req.body.assigned_to,
      userId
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
