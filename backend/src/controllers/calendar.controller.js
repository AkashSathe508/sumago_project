
import { fetchCalendarTasks } from "../services/calendar.service.js";

export const getCalendarTasksController = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const tasks = await fetchCalendarTasks(
      startDate,
      endDate,
      req.profile.id,
      req.profile.role
    );

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};
