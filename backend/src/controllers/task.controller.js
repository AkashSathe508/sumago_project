import {
  addTask,
  fetchAllTasks,
  fetchTaskById,
  editTask,
  removeTask,
  changeTaskStatus,
  fetchTaskHistory,
  restoreTaskService,
} from "../services/task.service.js";

// Create task
export const createTaskController = async (req, res, next) => {
  try {
    const task = await addTask({
      ...req.body,
      created_by: req.profile.id,
    });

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
    const tasks = await fetchAllTasks();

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
    const task = await fetchTaskById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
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
    const task = await editTask(
      req.params.id,
      req.body,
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
    const task = await removeTask(
      req.params.id,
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
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};
export const updateTaskStatusController = async (req, res, next) => {
  try {
    const task = await changeTaskStatus(
      req.params.id,
      req.body.status,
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
    const history = await fetchTaskHistory(req.params.id);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};


export const restoreTaskController = async (req, res, next) => {
  try {
    const task = await restoreTaskService(
      req.params.id,
      req.profile.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or is not deleted",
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
