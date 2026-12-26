import pool from "../config/db.js";
import { createHttpError } from "../utils/validation.js";

const TICKET_SELECT_FIELDS = `
  t.*,
  (
    t.due_at IS NOT NULL
    AND t.due_at < NOW()
    AND t.status NOT IN ('resolved', 'closed')
  ) AS is_overdue
`;

export const createTicket = async (ticketData) => {
  const {
    title,
    description,
    project_id,
    raised_by,
    assigned_to,
    category,
    priority,
    status,
    due_at,
    due_at_manual,
    sla_hours,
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
      status,
      due_at,
      due_at_manual
    )
    VALUES (
      $1,
      $2,
      $3::UUID,
      $4::UUID,
      $5::UUID,
      $6,
      $7,
      $8,
      CASE
        WHEN $10::BOOLEAN THEN $9::TIMESTAMPTZ
        ELSE NOW() + make_interval(hours => $11::INT)
      END,
      $10::BOOLEAN
    )
    RETURNING
      *,
      (
        due_at IS NOT NULL
        AND due_at < NOW()
        AND status NOT IN ('resolved', 'closed')
      ) AS is_overdue
  `;

  const values = [
    title,
    description,
    project_id || null,
    raised_by,
    assigned_to || null,
    category || null,
    priority || "medium",
    status || "open",
    due_at || null,
    Boolean(due_at_manual),
    sla_hours || 24,
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

export const getAllTickets = async (userId, role) => {
  const query = `
    SELECT
      ${TICKET_SELECT_FIELDS},
      p.full_name AS raised_by_name,
      a.full_name AS assigned_to_name,
      pr.project_name,
      pr.manager_id
    FROM public.tickets t
    LEFT JOIN public.profiles p
      ON t.raised_by = p.id
    LEFT JOIN public.profiles a
      ON t.assigned_to = a.id
    LEFT JOIN public.projects pr
      ON t.project_id = pr.id
    WHERE
      (t.project_id IS NULL OR pr.is_deleted = FALSE)
      AND (
        $2 = 'admin'
        OR (
          $2 = 'manager'
          AND (
            (t.project_id IS NOT NULL AND pr.manager_id = $1::UUID)
            OR t.raised_by = $1::UUID
            OR t.assigned_to = $1::UUID
          )
        )
        OR ($2 = 'employee' AND (t.raised_by = $1::UUID OR t.assigned_to = $1::UUID))
      )
    ORDER BY t.created_at DESC
  `;

  const result = await pool.query(query, [userId, role]);

  return result.rows;
};

export const getTicketById = async (id) => {
  const query = `
    SELECT
      ${TICKET_SELECT_FIELDS},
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
    WHERE t.id = $1::UUID
      AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0];
};

export const assignTicket = async (ticketId, userId, changedBy) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.status, t.assigned_to
       FROM public.tickets t
       LEFT JOIN public.projects pr ON t.project_id = pr.id
       WHERE t.id = $1::UUID
         AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [ticketId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTicket = oldResult.rows[0];

    if (["resolved", "closed"].includes(oldTicket.status)) {
      await client.query("ROLLBACK");
      throw createHttpError(
        400,
        "Cannot assign a resolved or closed ticket; reopen it first"
      );
    }

    const updateResult = await client.query(
      `UPDATE public.tickets
       SET
         assigned_to = $1::UUID,
         status = CASE
           WHEN status = 'open' THEN 'assigned'
           ELSE status
         END,
         updated_at = NOW()
       WHERE id = $2::UUID
       RETURNING
         *,
         (
           due_at IS NOT NULL
           AND due_at < NOW()
           AND status NOT IN ('resolved', 'closed')
         ) AS is_overdue`,
      [userId, ticketId]
    );

    const updatedTicket = updateResult.rows[0];

    if (
      oldTicket.assigned_to !== updatedTicket.assigned_to ||
      oldTicket.status !== updatedTicket.status
    ) {
      await client.query(
        `INSERT INTO public.ticket_history (
          ticket_id,
          changed_by,
          old_status,
          new_status,
          old_assigned_to,
          new_assigned_to,
          remarks
        )
        VALUES ($1::UUID, $2::UUID, $3, $4, $5::UUID, $6::UUID, $7)`,
        [
          ticketId,
          changedBy,
          oldTicket.status,
          updatedTicket.status,
          oldTicket.assigned_to,
          updatedTicket.assigned_to,
          "Ticket assignment updated",
        ]
      );
    }

    await client.query("COMMIT");

    return updatedTicket;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateTicketStatus = async (
  ticketId,
  status,
  changedBy,
  remarks = "Ticket status updated"
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const oldResult = await client.query(
      `SELECT t.status, t.assigned_to
       FROM public.tickets t
       LEFT JOIN public.projects pr ON t.project_id = pr.id
       WHERE t.id = $1::UUID
         AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
       FOR UPDATE OF t`,
      [ticketId]
    );

    if (oldResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const oldTicket = oldResult.rows[0];

    const updateResult = await client.query(
      `UPDATE public.tickets
       SET
         status = $1::VARCHAR(30),
         resolved_at = CASE
           WHEN $1::VARCHAR(30) = 'resolved'
             THEN COALESCE(resolved_at, NOW())
           WHEN $1::VARCHAR(30) = 'closed'
             THEN resolved_at
           ELSE NULL
         END,
         updated_at = NOW()
       WHERE id = $2::UUID
       RETURNING
         *,
         (
           due_at IS NOT NULL
           AND due_at < NOW()
           AND status NOT IN ('resolved', 'closed')
         ) AS is_overdue`,
      [status, ticketId]
    );

    const updatedTicket = updateResult.rows[0];

    if (oldTicket.status !== updatedTicket.status) {
      await client.query(
        `INSERT INTO public.ticket_history (
          ticket_id,
          changed_by,
          old_status,
          new_status,
          old_assigned_to,
          new_assigned_to,
          remarks
        )
        VALUES ($1::UUID, $2::UUID, $3, $4, $5::UUID, $6::UUID, $7)`,
        [
          ticketId,
          changedBy,
          oldTicket.status,
          updatedTicket.status,
          oldTicket.assigned_to,
          updatedTicket.assigned_to,
          remarks,
        ]
      );
    }

    await client.query("COMMIT");

    return updatedTicket;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateTicketPriority = async (ticketId, priority, slaHours) => {
  const query = `
    UPDATE public.tickets t
    SET
      priority = $1::VARCHAR(20),
      due_at = CASE
        WHEN t.due_at_manual = FALSE
          THEN COALESCE(t.created_at, NOW()) + make_interval(hours => $3::INT)
        ELSE t.due_at
      END,
      updated_at = NOW()
    WHERE t.id = $2::UUID
      AND (
        t.project_id IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.projects pr
          WHERE pr.id = t.project_id
            AND pr.is_deleted = FALSE
        )
      )
    RETURNING
      t.*,
      (
        t.due_at IS NOT NULL
        AND t.due_at < NOW()
        AND t.status NOT IN ('resolved', 'closed')
      ) AS is_overdue
  `;

  const result = await pool.query(query, [priority, ticketId, slaHours]);

  return result.rows[0];
};
