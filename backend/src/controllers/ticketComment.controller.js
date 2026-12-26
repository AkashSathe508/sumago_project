import {
  addTicketComment,
  fetchTicketComments,
} from "../services/ticketComment.service.js";
import { fetchTicketById } from "../services/ticket.service.js";
import { notifyTicketCommentAndMentions } from "../services/notification.service.js";
import { canAccessTicket } from "../utils/authorization.js";
import {
  assertValidUUID,
  validateAllowedFields,
} from "../utils/validation.js";

export const createTicketCommentController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const body = validateAllowedFields(req.body, ["comment"], {
      requireNonEmpty: true,
    });

    const ticket = await fetchTicketById(ticketId);

    const allowed = await canAccessTicket(ticket, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this ticket",
      });
    }

    const comment = await addTicketComment(
      ticketId,
      req.profile.id,
      body.comment
    );

    await notifyTicketCommentAndMentions(ticket, comment.comment, req.profile);

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketCommentsController = async (req, res, next) => {
  try {
    const ticketId = assertValidUUID(req.params.id, "ticket ID");
    const ticket = await fetchTicketById(ticketId);

    const allowed = await canAccessTicket(ticket, req.profile);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view comments on this ticket",
      });
    }

    const comments = await fetchTicketComments(ticketId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};
