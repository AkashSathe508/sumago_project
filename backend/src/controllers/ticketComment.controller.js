
import {
    addTicketComment,
    fetchTicketComments
} from "../services/ticketComment.service.js";

export const createTicketCommentController = async (req, res, next) => {
  try {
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
        const comments = await fetchTicketComments(req.params.id);

        res.status(200).json({
            success: true,
            count: comments.length,
            data: comments
        });
    } catch (error) {
        next(error);
    }
};
