
import pool from "../config/db.js";

export const createTicketHistory = async (historyData) => {
    const {
        ticket_id,
        changed_by,
        old_status,
        new_status,
        old_assigned_to,
        new_assigned_to,
        remarks
    } = historyData;

    const query = `
        INSERT INTO public.ticket_history (
            ticket_id,
            changed_by,
            old_status,
            new_status,
            old_assigned_to,
            new_assigned_to,
            remarks
        )
        VALUES (
            $1::UUID,
            $2::UUID,
            $3,
            $4,
            $5::UUID,
            $6::UUID,
            $7
        )
        RETURNING *
    `;

    const values = [
        ticket_id,
        changed_by || null,
        old_status || null,
        new_status || null,
        old_assigned_to || null,
        new_assigned_to || null,
        remarks || null
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};

export const getTicketHistory = async (ticketId) => {
    const query = `
        SELECT
            th.*,
            p.full_name AS changed_by_name
        FROM public.ticket_history th
        LEFT JOIN public.profiles p
            ON th.changed_by = p.id
        WHERE th.ticket_id = $1::UUID
        ORDER BY th.created_at ASC
    `;

    const result = await pool.query(query, [ticketId]);

    return result.rows;
};
