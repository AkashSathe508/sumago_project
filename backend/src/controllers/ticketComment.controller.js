
import {
    addTicketComment,
    fetchTicketComments
} from "../services/ticketComment.service.js";

export const createTicketCommentController = async (req, res, next) => {
    try {
        const { user_id, comment } = req.body || {};

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        const result = await addTicketComment(
            req.params.id,
            user_id,
            comment
        );

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: result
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
