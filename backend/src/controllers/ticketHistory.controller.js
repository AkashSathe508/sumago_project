import { fetchTicketHistory } from "../services/ticketHistory.service.js";
import { fetchTicketById } from "../services/ticket.service.js";
import { canAccessTicket } from "../utils/authorization.js";
import { assertValidUUID } from "../utils/validation.js";

export const getTicketHistoryController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");

    const ticket = await fetchTicketById(ticketId);

    const allowed = await canAccessTicket(ticket, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot access history of this ticket",
      });
    }

    const history = await fetchTicketHistory(ticketId);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
