import {
  addTicket,
  fetchAllTickets,
  fetchTicketById,
  assignTicketToUser,
  changeTicketStatus,
  changeTicketPriority,
  validateTicketStatusTransition,
  VALID_TICKET_PRIORITIES,
  VALID_TICKET_STATUSES,
} from "../services/ticket.service.js";
import {
  fetchProjectById,
  isProjectManager,
  isProjectMember,
} from "../services/project.service.js";
import {
  canAccessTicket,
  verifyAssigneeEligibility,
} from "../utils/authorization.js";
import { notifyTicketAssigned } from "../services/notification.service.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

export const createTicketController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const userId = req.profile.id;

    const allowedFields = [
      "title",
      "description",
      "project_id",
      "assigned_to",
      "category",
      "priority",
      "due_at",
    ];
    const body = validateAllowedFields(req.body, allowedFields);

    if (
      role === "employee" &&
      Object.prototype.hasOwnProperty.call(body, "assigned_to") &&
      body.assigned_to !== null
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot assign tickets",
      });
    }

    if (
      role === "employee" &&
      Object.prototype.hasOwnProperty.call(body, "due_at") &&
      body.due_at !== null
    ) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot set due_at manually",
      });
    }

    let project = null;
    if (body.project_id !== undefined && body.project_id !== null) {
      const projectId = assertValidUUID(body.project_id, "project ID");
      project = await fetchProjectById(projectId);

      if (role === "manager" && project.manager_id !== userId) {
        return res.status(403).json({
          success: false,
          message: "You can only raise tickets for projects you manage",
        });
      }

      if (role === "employee") {
        const isMember = await isProjectMember(project.id, userId);
        if (!isMember) {
          return res.status(403).json({
            success: false,
            message: "You can only raise tickets for projects you are a member of",
          });
        }
      }
    }

    if (body.assigned_to !== undefined && body.assigned_to !== null) {
      await verifyAssigneeEligibility(body.assigned_to, project);
    }

    const ticket = await addTicket({
      ...body,
      raised_by: userId,
    });

    await notifyTicketAssigned(ticket, userId);

    res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTicketsController = async (req, res, next) => {
  try {
    const role = req.profile.role;
    const userId = req.profile.id;

    const tickets = await fetchAllTickets(userId, role);

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketByIdController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const ticket = await fetchTicketById(ticketId);

    const allowed = await canAccessTicket(ticket, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this ticket",
      });
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const assignTicketController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const body = validateAllowedFields(req.body, ["assigned_to"], {
      requireNonEmpty: true,
    });
    const assignedTo = assertValidUUID(body.assigned_to, "assigned_to");
    const userId = req.profile.id;
    const role = req.profile.role;

    const existingTicket = await fetchTicketById(ticketId);

    let project = null;
    if (existingTicket.project_id) {
      project = await fetchProjectById(existingTicket.project_id);
    }

    if (role === "manager") {
      if (!existingTicket.project_id) {
        return res.status(403).json({
          success: false,
          message: "You cannot assign tickets without a project",
        });
      }

      const allowed = await isProjectManager(existingTicket.project_id, userId);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can assign tickets only in projects you manage",
        });
      }
    }

    await verifyAssigneeEligibility(assignedTo, project);

    const ticket = await assignTicketToUser(ticketId, assignedTo, userId);

    await notifyTicketAssigned(ticket, userId);

    res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatusController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const body = validateAllowedFields(req.body, ["status"], {
      requireNonEmpty: true,
    });
    const { status } = body;
    const userId = req.profile.id;

    if (!status || !VALID_TICKET_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status",
      });
    }

    const existingTicket = await fetchTicketById(ticketId);

    const allowed = await canAccessTicket(existingTicket, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this ticket",
      });
    }

    const isProjManager =
      req.profile.role === "manager" && existingTicket.project_id
        ? await isProjectManager(existingTicket.project_id, userId)
        : false;

    const { remarks } = validateTicketStatusTransition(
      existingTicket,
      status,
      req.profile,
      isProjManager
    );

    const ticket = await changeTicketStatus(ticketId, status, userId, remarks);

    res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicketPriorityController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const role = req.profile.role;
    const userId = req.profile.id;

    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot change ticket priority",
      });
    }

    const body = validateAllowedFields(req.body, ["priority"], {
      requireNonEmpty: true,
    });
    const { priority } = body;

    if (!priority || !VALID_TICKET_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority. Use low, medium, high, or urgent",
      });
    }

    const existingTicket = await fetchTicketById(ticketId);

    if (role === "manager") {
      if (!existingTicket.project_id) {
        return res.status(403).json({
          success: false,
          message: "You cannot update priority of tickets without a project",
        });
      }

      const allowed = await isProjectManager(existingTicket.project_id, userId);

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can update priority only in projects you manage",
        });
      }
    }

    const ticket = await changeTicketPriority(ticketId, priority);

    res.status(200).json({
      success: true,
      message: "Ticket priority updated successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};
