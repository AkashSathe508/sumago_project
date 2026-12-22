import {
  addTask,
  fetchAllTasks,
  fetchTaskById,
  editTask,
  removeTask,
  changeTaskStatus,
  fetchTaskHistory,
  restoreTaskService,
  fetchTaskForRestore
} from "../services/task.service.js";

import { isProjectManager } from "../services/project.service.js";

// Create task

export const createTaskController = async (req, res, next) => {
  try {
    const role = req.profile.role;

    // Fields allowed during task creation
    const allowedFields = [
      "project_id",
      "title",
      "description",
      "priority",
      "status",
      "start_date",
      "due_date",
    ];

    // Reject unexpected or protected fields
    const invalidFields = Object.keys(req.body).filter(
      field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid fields in request",
        fields: invalidFields,
      });
    }

    // Employees cannot create urgent-priority tasks
    if (role === "employee" && req.body.priority === "urgent") {
      return res.status(403).json({
        success: false,
        message: "Employees cannot create urgent-priority tasks",
      });
    }

    const taskData = {
      project_id: req.body.project_id,
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      status: req.body.status,
      start_date: req.body.start_date,
      due_date: req.body.due_date,
      created_by: req.profile.id,
    };

    const task = await addTask(taskData);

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

    let tasks = await fetchAllTasks();

    if (role === "manager") {
      tasks = tasks.filter(
        (task) => task.manager_id === userId
      );
    }

    if (role === "employee") {
      tasks = tasks.filter(
        (task) => task.assigned_to === userId
      );
    }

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
    const taskId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can view tasks only in projects they manage
    if (role === "manager") {
      const allowed = await isProjectManager(
        task.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You cannot access tasks outside your projects",
        });
      }
    }

    // Employee can view only tasks assigned to them
    if (
      role === "employee" &&
      task.assigned_to !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can access only tasks assigned to you",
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
    const taskId = req.params.id;
    const userId = req.profile.id;

    // Fetch existing task
    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can update only tasks in managed projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        existingTask.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can update tasks only in projects you manage",
        });
      }
    }

    // Employees cannot change priority or assignment
    if (
      role === "employee" &&
      ["priority", "assigned_to"].some(field =>
        Object.prototype.hasOwnProperty.call(req.body, field)
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot change task priority or assignment",
      });
    }

    // Employees can edit only their assigned tasks
    if (
      role === "employee" &&
      existingTask.assigned_to !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can edit only tasks assigned to you",
      });
    }

    const task = await editTask(
      taskId,
      req.body,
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
    const role = req.profile.role;
    const taskId = req.params.id;

    // Fetch task details
    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can delete only tasks in managed projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        existingTask.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can delete tasks only in projects you manage",
        });
      }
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

export const updateTaskStatusController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const taskId = req.params.id;
    const userId = req.profile.id;

    // Fetch existing task
    const existingTask = await fetchTaskById(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can update status only in managed projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        existingTask.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can update task status only in projects you manage",
        });
      }
    }

    // Employee can update only assigned tasks
    if (
      role === "employee" &&
      existingTask.assigned_to !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can update only tasks assigned to you",
      });
    }

    const task = await changeTaskStatus(
      taskId,
      req.body.status,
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
    const taskId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    // First verify that the task exists and is active
    const task = await fetchTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Manager can access history only for their projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        task.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You cannot access history of tasks outside your projects",
        });
      }
    }

    // Employee can access history only for assigned tasks
    if (
      role === "employee" &&
      task.assigned_to !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You can access history only for tasks assigned to you",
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

export const restoreTaskController = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const role = req.profile.role;
    const taskId = req.params.id;

    // Retrieve deleted task, including soft-deleted records
    const existingTask = await fetchTaskForRestore(taskId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Deleted task not found",
      });
    }

    // Manager can restore only tasks in managed projects
    if (role === "manager") {
      const allowed = await isProjectManager(
        existingTask.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can restore tasks only in projects you manage",
        });
      }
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
