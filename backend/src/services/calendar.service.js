import { getCalendarTasks } from "../models/calendar.model.js";

export const fetchCalendarTasks = async (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new Error("Start date and end date are required");
  }

  if (new Date(startDate) > new Date(endDate)) {
    throw new Error("Start date cannot be after end date");
  }

  return await getCalendarTasks(startDate, endDate);
};