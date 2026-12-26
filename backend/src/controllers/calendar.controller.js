import {
  fetchCalendarTasks,
  fetchCalendarIcs,
} from "../services/calendar.service.js";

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

export const getCalendarIcsController = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const ics = await fetchCalendarIcs(req.profile.id, req.profile.role, {
      startDate,
      endDate,
    });

    res.setHeader("Content-Type", "text/calendar; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="helpdesk-deadlines.ics"'
    );

    res.status(200).send(ics);
  } catch (error) {
    next(error);
  }
};
