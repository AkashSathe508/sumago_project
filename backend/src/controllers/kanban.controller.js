import {
  fetchKanbanBoard,
  updateKanbanTaskStatus,
} from "../services/kanban.service.js";

export const getKanbanBoardController = async (req, res, next) => {
  try {
    const board = await fetchKanbanBoard(req.params.projectId);

    res.status(200).json({
      success: true,
      message: "Kanban board retrieved successfully",
      data: board,
    });
  } catch (error) {
    next(error);
  }
};

// Move task between Kanban columns
export const moveKanbanTaskController = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await updateKanbanTaskStatus(taskId, status);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task moved successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};