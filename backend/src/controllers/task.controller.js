import {
  addTask,
  fetchAllTasks,
  fetchTaskById,
} from "../services/task.service.js";

// Create task
export const createTaskController = async (req, res, next) => {
  try {
    const task = await addTask(req.body);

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