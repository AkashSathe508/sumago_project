
import { getCalendarTasks } from "../models/calendar.model.js";

export const fetchCalendarTasks = async (
  startDate,
  endDate,
  userId,
  role
) => {
  if (!startDate || !endDate) {
    const error = new Error("Start date and end date are required");
    error.statusCode = 400;
    throw error;
  }

  if (!userId || !role) {
    const error = new Error("User information is required");
    error.statusCode = 400;
    throw error;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    const error = new Error("Invalid date format");
    error.statusCode = 400;
    throw error;
  }

  if (start > end) {
    const error = new Error("Start date cannot be after end date");
    error.statusCode = 400;
    throw error;
  }

  return await getCalendarTasks(
    startDate,
    endDate,
    userId,
    role
  );
};
