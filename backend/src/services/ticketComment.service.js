import {
  createTicketComment,
  getTicketComments,
} from "../models/ticketComment.model.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const addTicketComment = async (ticketId, userId, comment) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");
  const validUserId = assertValidUUID(userId, "user ID");

  if (typeof comment !== "string" || !comment.trim()) {
    throw createHttpError(400, "Comment cannot be empty");
  }

  return await createTicketComment(validTicketId, validUserId, comment.trim());
};

export const fetchTicketComments = async (ticketId) => {
  const validTicketId = assertValidUUID(ticketId, "ticket ID");
  return await getTicketComments(validTicketId);
};
