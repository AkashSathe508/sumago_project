import {
  createTicket,
  getAllTickets,
  getTicketById,
  assignTicket,
  updateTicketStatus,
  updateTicketPriority,
} from "../models/ticket.model.js";
import {
  assertValidUUID,
  createHttpError,
  parseStrictTimestamp,
} from "../utils/validation.js";

const VALID_PRIORITIES = ["low", "medium", "high", "urgent"];
const VALID_STATUSES = [
  "open",
  "assigned",
  "in_progress",
  "pending",
  "resolved",
  "closed",
];

export const addTicket = async (ticketData) => {
  const { title, description, raised_by, priority, due_at, project_id, assigned_to } =
    ticketData;

  if (typeof title !== "string" || !title.trim()) {
    throw createHttpError(400, "Ticket title is required");
  }

  if (typeof description !== "string" || !description.trim()) {
    throw createHttpError(400, "Ticket description is required");
  }

  if (!raised_by) {
    throw createHttpError(400, "Ticket creator is required");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw createHttpError(400, "Invalid ticket priority");
  }

  let parsedDueAt = null;
  if (due_at !== undefined && due_at !== null) {
    parsedDueAt = parseStrictTimestamp(due_at, "due_at");
  }

  if (project_id !== undefined && project_id !== null) {
    assertValidUUID(project_id, "project ID");
  }

  if (assigned_to !== undefined && assigned_to !== null) {
    assertValidUUID(assigned_to, "assigned_to");
  }

  return await createTicket({
    ...ticketData,
    title: title.trim(),
    description: description.trim(),
    due_at: parsedDueAt,
    status: assigned_to ? "assigned" : "open",
  });
};

export const fetchAllTickets = async (userId, role) => {
  return await getAllTickets(userId, role);
};

export const fetchTicketById = async (id) => {
  const validId = assertValidUUID(id, "ticket ID");
  const ticket = await getTicketById(validId);

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};

export const assignTicketToUser = async (ticketId, userId, changedBy) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");
  const validUserId = assertValidUUID(userId, "assigned user ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  const ticket = await assignTicket(validTicketId, validUserId, validChangedBy);

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};

export const changeTicketStatus = async (ticketId, status, changedBy) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  if (!VALID_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid ticket status");
  }

  const ticket = await updateTicketStatus(validTicketId, status, validChangedBy);

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};

export const changeTicketPriority = async (ticketId, priority) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");

  if (!VALID_PRIORITIES.includes(priority)) {
    throw createHttpError(400, "Invalid ticket priority");
  }

  const ticket = await updateTicketPriority(validTicketId, priority);

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};
