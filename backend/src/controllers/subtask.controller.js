import {
  addSubtask,
  fetchSubtasksByTaskId,
  editSubtask,
  removeSubtask
} from "../services/subtask.service.js";

// Create subtask
export const createSubtaskController = async (req, res, next) => {
  try {
    const subtask = await addSubtask({...req.body,task_id: req.params.taskId,});

    res.status(201).json({
      success: true,
      message: "Subtask created successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};

// Get subtasks by task ID
export const getSubtasksController = async (req, res, next) => {
  try {
    const subtasks = await fetchSubtasksByTaskId(req.params.taskId);

    res.status(200).json({
      success: true,
      count: subtasks.length,
      data: subtasks,
    });
  } catch (error) {
    next(error);
  }
};
// Update subtask
export const updateSubtaskController = async (req, res, next) => {
  try {
    const subtask = await editSubtask(req.params.id, req.body);

    if (!subtask) {
      return res.status(404).json({
        success: false,
        message: "Subtask not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subtask updated successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};

// Delete subtask
export const deleteSubtaskController = async (req, res, next) => {
  try {
    const subtask = await removeSubtask(req.params.id);

    if (!subtask) {
      return res.status(404).json({
        success: false,
        message: "Subtask not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subtask deleted successfully",
      data: subtask,
    });
  } catch (error) {
    next(error);
  }
};