
import {
    addTicketComment,
    fetchTicketComments
} from "../services/ticketComment.service.js";

import { fetchTicketById } from "../services/ticket.service.js";
import { isProjectManager } from "../services/project.service.js";


export const createTicketCommentController = async (req, res, next) => {
  try {
    const ticket = await fetchTicketById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const allowed = await checkTicketAccess(ticket, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this ticket",
      });
    }

    const comment = await addTicketComment({
      ...req.body,
      ticket_id: req.params.id,
      user_id: req.profile.id,
    });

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
    const ticket = await fetchTicketById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const allowed = await checkTicketAccess(ticket, req);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You cannot view comments on this ticket",
      });
    }

    const comments = await fetchTicketComments(req.params.id);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};


const checkTicketAccess = async (ticket, req) => {
  const role = req.profile.role;
  const userId = req.profile.id;

  if (role === "admin") return true;

  if (role === "manager") {
    if (!ticket.project_id) return false;

    return await isProjectManager(ticket.project_id, userId);
  }

  if (role === "employee") {
    return (
      ticket.raised_by === userId ||
      ticket.assigned_to === userId
    );
  }

  return false;
};

