
import pool from "../config/db.js";

export const createTicket = async (ticketData) => {
    const {
        title,
        description,
        project_id,
        raised_by,
        assigned_to,
        category,
        priority,
        due_at
    } = ticketData;

    const query = `
        INSERT INTO public.tickets (
            title,
            description,
            project_id,
            raised_by,
            assigned_to,
            category,
            priority,
            due_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
    `;

    const values = [
        title,
        description,
        project_id || null,
        raised_by,
        assigned_to || null,
        category || null,
        priority || "medium",
        due_at || null
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};


export const getAllTickets = async () => {
    const query = `
        SELECT
            t.*,
            p.full_name AS raised_by_name,
            a.full_name AS assigned_to_name,
            pr.project_name
        FROM public.tickets t
        LEFT JOIN public.profiles p
            ON t.raised_by = p.id
        LEFT JOIN public.profiles a
            ON t.assigned_to = a.id
        LEFT JOIN public.projects pr
            ON t.project_id = pr.id
        ORDER BY t.created_at DESC
    `;

    const result = await pool.query(query);

    return result.rows;
};


export const getTicketById = async (id) => {
    const query = `
        SELECT
            t.*,
            p.full_name AS raised_by_name,
            a.full_name AS assigned_to_name,
            pr.project_name
        FROM public.tickets t
        LEFT JOIN public.profiles p
            ON t.raised_by = p.id
        LEFT JOIN public.profiles a
            ON t.assigned_to = a.id
        LEFT JOIN public.projects pr
            ON t.project_id = pr.id
        WHERE t.id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};


export const assignTicket = async (ticketId, userId) => {
    const query = `
        UPDATE public.tickets
        SET
            assigned_to = $1,
            status = CASE
                WHEN status = 'open' THEN 'assigned'
                ELSE status
            END,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
    `;

    const result = await pool.query(query, [userId, ticketId]);

    return result.rows[0];
};



export const updateTicketStatus = async (ticketId, status) => {
    const query = `
        UPDATE public.tickets
        SET
            status = $1::VARCHAR(30),
            resolved_at = CASE
                WHEN $1::VARCHAR(30) = 'resolved'
                    THEN NOW()
                WHEN $1::VARCHAR(30) IN (
                    'open',
                    'assigned',
                    'in_progress',
                    'pending'
                )
                    THEN NULL
                ELSE resolved_at
            END,
            updated_at = NOW()
        WHERE id = $2::UUID
        RETURNING *
    `;

    const result = await pool.query(query, [status, ticketId]);

    return result.rows[0];
};


export const updateTicketPriority = async (ticketId, priority) => {
    const query = `
        UPDATE public.tickets
        SET
            priority = $1::VARCHAR(20),
            updated_at = NOW()
        WHERE id = $2::UUID
        RETURNING *
    `;

    const result = await pool.query(query, [priority, ticketId]);

    return result.rows[0];
};

