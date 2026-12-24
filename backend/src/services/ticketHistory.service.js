import { getTicketHistory } from "../models/ticketHistory.model.js";
import { assertValidUUID } from "../utils/validation.js";

export const fetchTicketHistory = async (ticketId) => {
  const validId = assertValidUUID(ticketId, "ticket ID");
  return await getTicketHistory(validId);
};
