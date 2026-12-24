import { getCalendarTasks } from "../models/calendar.model.js";
import { createHttpError, parseStrictDate } from "../utils/validation.js";

export const fetchCalendarTasks = async (startDate, endDate, userId, role) => {
  if (!startDate || !endDate) {
    throw createHttpError(400, "Start date and end date are required");
  }

  if (!userId || !role) {
    throw createHttpError(400, "User information is required");
  }

  const parsedStart = parseStrictDate(startDate, "startDate");
  const parsedEnd = parseStrictDate(endDate, "endDate");

  if (parsedStart > parsedEnd) {
    throw createHttpError(400, "Start date cannot be after end date");
  }

  return await getCalendarTasks(parsedStart, parsedEnd, userId, role);
};
