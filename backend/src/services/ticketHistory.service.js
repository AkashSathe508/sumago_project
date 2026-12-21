import { getTicketHistory } from "../models/ticketHistory.model.js";

export const fetchTicketHistory = async (ticketId) => {
  if (!ticketId) {
    throw new Error("Ticket ID is required");
  }

  return await getTicketHistory(ticketId);
};