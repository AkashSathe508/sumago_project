import { getCalendarTasks } from "../models/calendar.model.js";
import {
  createHttpError,
  formatDateOnly,
  parseStrictDate,
} from "../utils/validation.js";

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

const escapeIcsText = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
};

const formatIcsUtcTimestamp = (dateInput) => {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
};

export const buildIcsCalendar = (items, now = new Date()) => {
  const dtStamp = formatIcsUtcTimestamp(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Unified Work & Learning Platform//Module 3 Helpdesk//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const item of items) {
    const summaryPrefix =
      item.type === "ticket" && item.ticket_code
        ? `[${item.ticket_code}] `
        : `[${item.type.toUpperCase()}] `;
    const summary = escapeIcsText(`${summaryPrefix}${item.title}`);
    const descriptionParts = [
      `Type: ${item.type}`,
      `Status: ${item.status}`,
      `Priority: ${item.priority || "medium"}`,
      item.project_name ? `Project: ${item.project_name}` : null,
      item.description ? item.description : null,
    ].filter(Boolean);

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${item.type}-${item.id}@helpdesk.local`);
    lines.push(`DTSTAMP:${dtStamp}`);

    if (item.type === "ticket" && item.due_at) {
      lines.push(`DTSTART:${formatIcsUtcTimestamp(item.due_at)}`);
    } else {
      const dateStr = formatDateOnly(item.due_date);
      lines.push(`DTSTART;VALUE=DATE:${dateStr.replace(/-/g, "")}`);
    }

    lines.push(`SUMMARY:${summary}`);
    lines.push(`DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`);
    lines.push(`CATEGORIES:${item.type.toUpperCase()}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
};

export const fetchCalendarIcs = async (
  userId,
  role,
  { startDate = null, endDate = null } = {}
) => {
  if (!userId || !role) {
    throw createHttpError(400, "User information is required");
  }

  let parsedStart = null;
  let parsedEnd = null;

  if (startDate || endDate) {
    if (!startDate || !endDate) {
      throw createHttpError(
        400,
        "Both startDate and endDate are required when filtering by date"
      );
    }
    parsedStart = parseStrictDate(startDate, "startDate");
    parsedEnd = parseStrictDate(endDate, "endDate");
    if (parsedStart > parsedEnd) {
      throw createHttpError(400, "Start date cannot be after end date");
    }
  }

  const items = await getCalendarTasks(parsedStart, parsedEnd, userId, role);
  return buildIcsCalendar(items);
};
