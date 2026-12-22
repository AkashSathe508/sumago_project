
import { addTicket,
    fetchAllTickets,
    fetchTicketById,
    assignTicketToUser,
    changeTicketStatus,
    changeTicketPriority,
} from "../services/ticket.service.js";



import { isProjectManager } from "../services/project.service.js";

export const createTicketController = async (req, res, next) => {
  try {
    const ticket = await addTicket({
      ...req.body,
      raised_by: req.profile.id,
    });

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

    let tickets = await fetchAllTickets();

    // Admin can view all tickets
    if (role === "admin") {
      // No filtering required
    }

    // Manager can view tickets in projects they manage
    else if (role === "manager") {
      tickets = tickets.filter(
        (ticket) => ticket.manager_id === userId
      );
    }

    // Employee can view tickets they raised or are assigned to
    else if (role === "employee") {
      tickets = tickets.filter(
        (ticket) =>
          ticket.raised_by === userId ||
          ticket.assigned_to === userId
      );
    }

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
    const ticket = await fetchTicketById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const role = req.profile.role;
    const userId = req.profile.id;

    let allowed = false;

    // Admin can access all tickets
    if (role === "admin") {
      allowed = true;
    }

    // Manager can access tickets in managed projects
    else if (role === "manager" && ticket.project_id) {
      allowed = await isProjectManager(
        ticket.project_id,
        userId
      );
    }

    // Employee can access tickets they raised or are assigned to
    else if (role === "employee") {
      allowed =
        ticket.raised_by === userId ||
        ticket.assigned_to === userId;
    }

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
    const { assigned_to } = req.body;
    const userId = req.profile.id;
    const role = req.profile.role;
    const ticketId = req.params.id;

    // Validate assignee
    if (!assigned_to) {
      return res.status(400).json({
        success: false,
        message: "Assignee ID is required",
      });
    }

    // Retrieve existing ticket
    const existingTicket = await fetchTicketById(ticketId);

    if (!existingTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Manager can assign tickets only in managed projects
    if (role === "manager") {
      if (!existingTicket.project_id) {
        return res.status(403).json({
          success: false,
          message: "You cannot assign tickets without a project",
        });
      }

      const allowed = await isProjectManager(
        existingTicket.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can assign tickets only in projects you manage",
        });
      }
    }

    const ticket = await assignTicketToUser(
      ticketId,
      assigned_to,
      userId
    );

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
    const { status } = req.body;
    const ticketId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Validate status
    const validStatuses = [
      "open",
      "assigned",
      "in_progress",
      "pending",
      "resolved",
      "closed",
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status",
      });
    }

    // Retrieve existing ticket
    const existingTicket = await fetchTicketById(ticketId);

    if (!existingTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    let allowed = false;

    // Admin can update any ticket
    if (role === "admin") {
      allowed = true;
    }

    // Manager can update tickets in managed projects
    else if (role === "manager" && existingTicket.project_id) {
      allowed = await isProjectManager(
        existingTicket.project_id,
        userId
      );
    }

    // Employee can update tickets they raised or are assigned to
    else if (role === "employee") {
      allowed =
        existingTicket.raised_by === userId ||
        existingTicket.assigned_to === userId;
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this ticket",
      });
    }

    const ticket = await changeTicketStatus(
      ticketId,
      status,
      userId
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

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
    const { priority } = req.body || {};
    const ticketId = req.params.id;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Validate priority
    const validPriorities = ["low", "medium", "high", "urgent"];

    if (!priority || !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority. Use low, medium, high, or urgent",
      });
    }

    // Only Admin and Manager can update priority
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Employees cannot change ticket priority",
      });
    }

    // Retrieve existing ticket
    const existingTicket = await fetchTicketById(ticketId);

    if (!existingTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Manager can update priority only in managed projects
    if (role === "manager") {
      if (!existingTicket.project_id) {
        return res.status(403).json({
          success: false,
          message: "You cannot update priority of tickets without a project",
        });
      }

      const allowed = await isProjectManager(
        existingTicket.project_id,
        userId
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You can update priority only in projects you manage",
        });
      }
    }

    const ticket = await changeTicketPriority(ticketId, priority);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Ticket priority updated successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};



