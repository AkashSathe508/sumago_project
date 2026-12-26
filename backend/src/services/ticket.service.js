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

export const VALID_TICKET_PRIORITIES = ["low", "medium", "high", "urgent"];
export const VALID_TICKET_STATUSES = [
  "open",
  "assigned",
  "in_progress",
  "pending",
  "resolved",
  "closed",
];

export const TICKET_PRIORITY_SLA_HOURS = {
  urgent: 4,
  high: 8,
  medium: 24,
  low: 72,
};

export const ALLOWED_TICKET_TRANSITIONS = {
  open: ["assigned"],
  assigned: ["in_progress"],
  in_progress: ["pending", "resolved"],
  pending: ["in_progress"],
  resolved: ["closed", "open", "assigned"],
  closed: ["open", "assigned"],
};

/**
 * Validate ticket status transition and actor role permissions.
 * Returns { isReopen, remarks }.
 */
export const validateTicketStatusTransition = (
  ticket,
  nextStatus,
  profile,
  isProjManager = false
) => {
  if (!VALID_TICKET_STATUSES.includes(nextStatus)) {
    throw createHttpError(400, "Invalid ticket status");
  }

  const currentStatus = ticket.status;
  const allowedTargets = ALLOWED_TICKET_TRANSITIONS[currentStatus] || [];

  if (!allowedTargets.includes(nextStatus)) {
    throw createHttpError(
      400,
      `Invalid status transition from '${currentStatus}' to '${nextStatus}'`
    );
  }

  const userId = profile.id;
  const role = profile.role;
  const isAdmin = role === "admin";
  const isRaiser = ticket.raised_by === userId;
  const isAssignee = ticket.assigned_to === userId;

  const isReopen =
    ["resolved", "closed"].includes(currentStatus) &&
    ["open", "assigned"].includes(nextStatus);

  if (nextStatus === "assigned" && !ticket.assigned_to) {
    throw createHttpError(
      400,
      "Cannot set status to 'assigned' without an assignee"
    );
  }

  if (isReopen) {
    const canManagerReopen = role === "manager" && (isRaiser || isAssignee);
    if (!isAdmin && !isRaiser && !canManagerReopen) {
      throw createHttpError(
        403,
        "Only the ticket raiser or an admin can reopen a resolved or closed ticket"
      );
    }
    return { isReopen: true, remarks: "Ticket reopened" };
  }

  if (nextStatus === "resolved") {
    if (!isAdmin && !isAssignee) {
      throw createHttpError(
        403,
        "Only the ticket assignee or an admin can resolve a ticket"
      );
    }
    return { isReopen: false, remarks: "Ticket resolved" };
  }

  if (nextStatus === "closed") {
    if (!isAdmin && !isRaiser && !isProjManager) {
      throw createHttpError(
        403,
        "Only the ticket raiser, project manager, or an admin can close a ticket"
      );
    }
    return { isReopen: false, remarks: "Ticket closed" };
  }

  if (currentStatus === "open" && nextStatus === "assigned") {
    if (!isAdmin && !isProjManager) {
      throw createHttpError(
        403,
        "Only a project manager or an admin can move a ticket to assigned"
      );
    }
    return { isReopen: false, remarks: "Ticket status updated" };
  }

  // assigned -> in_progress, in_progress <-> pending
  if (!isAdmin && !isAssignee && !isProjManager) {
    throw createHttpError(
      403,
      "Only the ticket assignee, project manager, or an admin can update work status"
    );
  }

  return { isReopen: false, remarks: "Ticket status updated" };
};

export const getPrioritySlaHours = (priority = "medium") => {
  return TICKET_PRIORITY_SLA_HOURS[priority] ?? 24;
};

export const addTicket = async (ticketData) => {
  const {
    title,
    description,
    raised_by,
    priority,
    due_at,
    project_id,
    assigned_to,
  } = ticketData;

  if (typeof title !== "string" || !title.trim()) {
    throw createHttpError(400, "Ticket title is required");
  }

  if (typeof description !== "string" || !description.trim()) {
    throw createHttpError(400, "Ticket description is required");
  }

  if (!raised_by) {
    throw createHttpError(400, "Ticket creator is required");
  }

  const effectivePriority = priority || "medium";
  if (!VALID_TICKET_PRIORITIES.includes(effectivePriority)) {
    throw createHttpError(400, "Invalid ticket priority");
  }

  let parsedDueAt = null;
  let dueAtManual = false;
  if (due_at !== undefined && due_at !== null) {
    parsedDueAt = parseStrictTimestamp(due_at, "due_at");
    dueAtManual = true;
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
    priority: effectivePriority,
    due_at: parsedDueAt,
    due_at_manual: dueAtManual,
    sla_hours: getPrioritySlaHours(effectivePriority),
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

export const changeTicketStatus = async (
  ticketId,
  status,
  changedBy,
  remarks = "Ticket status updated"
) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");
  const validChangedBy = assertValidUUID(changedBy, "changedBy user ID");

  if (!VALID_TICKET_STATUSES.includes(status)) {
    throw createHttpError(400, "Invalid ticket status");
  }

  const ticket = await updateTicketStatus(
    validTicketId,
    status,
    validChangedBy,
    remarks
  );

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};

export const changeTicketPriority = async (ticketId, priority) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");

  if (!VALID_TICKET_PRIORITIES.includes(priority)) {
    throw createHttpError(400, "Invalid ticket priority");
  }

  const ticket = await updateTicketPriority(
    validTicketId,
    priority,
    getPrioritySlaHours(priority)
  );

  if (!ticket) {
    throw createHttpError(404, "Ticket not found");
  }

  return ticket;
};
