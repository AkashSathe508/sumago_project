
import pool from "../config/db.js";

export const createTicketComment = async (ticketId, userId, comment) => {
    const query = `
        INSERT INTO public.ticket_comments (
            ticket_id,
            user_id,
            comment
        )
        VALUES ($1::UUID, $2::UUID, $3)
        RETURNING *
    `;

    const result = await pool.query(query, [
        ticketId,
        userId,
        comment
    ]);

    return result.rows[0];
};

export const getTicketComments = async (ticketId) => {
    const query = `
        SELECT
            tc.*,
            p.full_name AS user_name
        FROM public.ticket_comments tc
        JOIN public.profiles p
            ON tc.user_id = p.id
        WHERE tc.ticket_id = $1::UUID
        ORDER BY tc.created_at ASC
    `;

    const result = await pool.query(query, [ticketId]);

    return result.rows;
};
