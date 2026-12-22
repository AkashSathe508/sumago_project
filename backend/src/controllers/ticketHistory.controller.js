import { fetchTicketHistory } from "../services/ticketHistory.service.js";
import { isProjectManager } from "../services/project.service.js";
import { fetchTicketById } from "../services/ticket.service.js";


export const getTicketHistoryController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = req.profile.role;
    const userId = req.profile.id;

    // Retrieve ticket first
    const ticket = await fetchTicketById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    let allowed = false;

    // Admin can access all ticket histories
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
        message: "You cannot access history of this ticket",
      });
    }

    const history = await fetchTicketHistory(id);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
