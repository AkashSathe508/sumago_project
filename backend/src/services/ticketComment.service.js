
import {
    createTicketComment,
    getTicketComments
} from "../models/ticketComment.model.js";

export const addTicketComment = async (ticketId, userId, comment) => {
    if (!comment || !comment.trim()) {
        const error = new Error("Comment cannot be empty");
        error.statusCode = 400;
        throw error;
    }

    return await createTicketComment(
        ticketId,
        userId,
        comment.trim()
    );
};

export const fetchTicketComments = async (ticketId) => {
    return await getTicketComments(ticketId);
};
