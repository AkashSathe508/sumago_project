import cron from "node-cron";
import pool from "../config/db.js";
import { createNotification } from "../models/notification.model.js";
import { sendHelpdeskEmail } from "../utils/helpdeskMailer.js";

let scheduledTask = null;

/**
 * Return current YYYY-MM-DD in Asia/Kolkata timezone.
 */
export const getTodayIST = (now = new Date()) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
};

/**
 * Add days to a YYYY-MM-DD string in UTC calendar space.
 */
export const addDaysToDateStr = (dateStr, days) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
};

const ensureNotificationOnce = async ({
  user_id,
  type,
  entity_type,
  entity_id,
  title,
  message,
}) => {
  const existing = await pool.query(
    `SELECT id
     FROM public.notifications
     WHERE user_id = $1::UUID
       AND type = $2
       AND entity_type = $3
       AND entity_id = $4::UUID
       AND message = $5
     LIMIT 1;`,
    [user_id, type, entity_type, entity_id, message]
  );

  if (existing.rowCount > 0) {
    return existing.rows[0];
  }

  return await createNotification({
    user_id,
    type,
    entity_type,
    entity_id,
    title,
    message,
  });
};

const claimAndDispatch = async ({
  dedupKey,
  eventType,
  entityType,
  entityId,
  recipientId,
  recipientEmail,
  title,
  message,
  emailSubject,
  emailText,
}) => {
  const claim = await pool.query(
    `INSERT INTO public.helpdesk_email_log (
      dedup_key,
      event_type,
      entity_type,
      entity_id,
      recipient_id
    )
    VALUES ($1, $2, $3, $4::UUID, $5::UUID)
    ON CONFLICT (dedup_key) DO NOTHING
    RETURNING id;`,
    [dedupKey, eventType, entityType, entityId, recipientId]
  );

  if (claim.rowCount === 0) {
    return "already_sent";
  }

  const logId = claim.rows[0].id;

  try {
    const mailResult = await sendHelpdeskEmail({
      to: recipientEmail,
      subject: emailSubject,
      text: emailText,
    });

    await ensureNotificationOnce({
      user_id: recipientId,
      type: eventType,
      entity_type: entityType,
      entity_id: entityId,
      title,
      message,
    });

    if (mailResult?.skipped) {
      await pool.query(
        `DELETE FROM public.helpdesk_email_log WHERE id = $1::UUID;`,
        [logId]
      );
      return "email_skipped";
    }

    return "sent";
  } catch (error) {
    // Allow future retry if SMTP delivery failed
    await pool.query(`DELETE FROM public.helpdesk_email_log WHERE id = $1::UUID;`, [
      logId,
    ]);
    console.error(
      `[HelpdeskReminder] Failed ${eventType} for ${entityType} ${entityId}:`,
      error.message
    );
    return "failed";
  }
};

/**
 * Run Module 3 reminders (task due tomorrow, task overdue) and overdue ticket escalation.
 * Uses helpdesk_email_log deduplication so reminders/escalations are never sent twice.
 */
export const runHelpdeskRemindersNow = async (referenceDate = null) => {
  const todayIST = referenceDate || getTodayIST();
  const tomorrowIST = addDaysToDateStr(todayIST, 1);

  const summary = {
    checkedDate: todayIST,
    tasksDueTomorrowSent: 0,
    tasksOverdueSent: 0,
    ticketEscalationsSent: 0,
    skippedDuplicates: 0,
    skippedEmails: 0,
    failed: 0,
  };

  // 1. Tasks due tomorrow or overdue (assigned active tasks in active/null projects, not completed)
  const taskRes = await pool.query(
    `SELECT
      t.id,
      t.title,
      TO_CHAR(t.due_date, 'YYYY-MM-DD') AS due_date,
      t.priority,
      t.assigned_to AS recipient_id,
      p.email AS recipient_email,
      p.full_name AS recipient_name
     FROM public.tasks t
     LEFT JOIN public.projects pr ON t.project_id = pr.id
     INNER JOIN public.profiles p ON t.assigned_to = p.id
     WHERE t.is_deleted = FALSE
       AND (t.project_id IS NULL OR pr.is_deleted = FALSE)
       AND t.status <> 'completed'
       AND t.due_date IS NOT NULL
       AND (t.due_date = $1::DATE OR t.due_date < $2::DATE)
       AND p.role IN ('admin', 'manager', 'employee')
       AND (
         t.project_id IS NULL
         OR p.role = 'admin'
         OR (p.role = 'manager' AND pr.manager_id = p.id)
         OR EXISTS (
           SELECT 1 FROM public.project_members pm
           WHERE pm.project_id = t.project_id AND pm.user_id = p.id
         )
       );`,
    [tomorrowIST, todayIST]
  );

  for (const row of taskRes.rows) {
    const isDueTomorrow = row.due_date === tomorrowIST;
    const eventType = isDueTomorrow ? "task_due_tomorrow" : "task_overdue";
    const dedupKey = `${eventType}:${row.id}:${row.due_date}:${row.recipient_id}`;

    const outcome = await claimAndDispatch({
      dedupKey,
      eventType,
      entityType: "task",
      entityId: row.id,
      recipientId: row.recipient_id,
      recipientEmail: row.recipient_email,
      title: isDueTomorrow
        ? `Task Due Tomorrow: ${row.title}`
        : `Task Overdue: ${row.title}`,
      message: isDueTomorrow
        ? `Task "${row.title}" is due tomorrow (${row.due_date}).`
        : `Task "${row.title}" was due on ${row.due_date} and is overdue.`,
      emailSubject: isDueTomorrow
        ? `[Tasks] Reminder: "${row.title}" due tomorrow (${row.due_date})`
        : `[Tasks] Overdue: "${row.title}" (due ${row.due_date})`,
      emailText: `Hello ${row.recipient_name || "Team Member"},\n\nTask: ${row.title}\nPriority: ${row.priority}\nDue Date: ${row.due_date}`,
    });

    if (outcome === "sent") {
      if (isDueTomorrow) summary.tasksDueTomorrowSent += 1;
      else summary.tasksOverdueSent += 1;
    } else if (outcome === "already_sent") {
      summary.skippedDuplicates += 1;
    } else if (outcome === "email_skipped") {
      summary.skippedEmails += 1;
    } else {
      summary.failed += 1;
    }
  }

  // 2. Overdue ticket escalation: project manager once per ticket, or admins if no project
  const ticketRes = await pool.query(
    `SELECT
      tk.id,
      tk.ticket_code,
      tk.title,
      tk.priority,
      tk.due_at,
      tk.project_id,
      pr.manager_id
     FROM public.tickets tk
     LEFT JOIN public.projects pr ON tk.project_id = pr.id
     WHERE (tk.project_id IS NULL OR pr.is_deleted = FALSE)
       AND tk.due_at IS NOT NULL
       AND tk.due_at < NOW()
       AND tk.status NOT IN ('resolved', 'closed');`
  );

  let adminRecipients = null;

  for (const tk of ticketRes.rows) {
    let recipients = [];

    if (tk.project_id && tk.manager_id) {
      const mgrRes = await pool.query(
        `SELECT id, email, full_name FROM public.profiles WHERE id = $1::UUID`,
        [tk.manager_id]
      );
      recipients = mgrRes.rows;
    } else {
      if (adminRecipients === null) {
        const admRes = await pool.query(
          `SELECT id, email, full_name FROM public.profiles WHERE role = 'admin'`
        );
        adminRecipients = admRes.rows;
      }
      recipients = adminRecipients;
    }

    const code = tk.ticket_code || tk.id;

    for (const recipient of recipients) {
      const dedupKey = `ticket_escalation:${tk.id}:${recipient.id}`;
      const outcome = await claimAndDispatch({
        dedupKey,
        eventType: "ticket_escalated",
        entityType: "ticket",
        entityId: tk.id,
        recipientId: recipient.id,
        recipientEmail: recipient.email,
        title: `Ticket Overdue Escalation: ${code}`,
        message: `Ticket ${code} (${tk.title}) is overdue and requires attention.`,
        emailSubject: `[Helpdesk Escalation] Overdue Ticket ${code}: ${tk.title}`,
        emailText: `Hello ${recipient.full_name || "Manager"},\n\nTicket ${code} (${tk.title}) is past its SLA due time (${new Date(tk.due_at).toISOString()}).\nPriority: ${tk.priority}`,
      });

      if (outcome === "sent") {
        summary.ticketEscalationsSent += 1;
      } else if (outcome === "already_sent") {
        summary.skippedDuplicates += 1;
      } else if (outcome === "email_skipped") {
        summary.skippedEmails += 1;
      } else {
        summary.failed += 1;
      }
    }
  }

  return summary;
};

export const initHelpdeskReminderCron = () => {
  if (
    process.env.NODE_ENV === "test" ||
    Boolean(process.env.NODE_TEST_CONTEXT) ||
    process.env.DISABLE_HELPDESK_EMAILS === "true" ||
    process.env.ENABLE_HELPDESK_CRON === "false"
  ) {
    return null;
  }

  if (scheduledTask) return scheduledTask;

  // Run every 15 minutes in Asia/Kolkata; helpdesk_email_log dedup_key prevents duplicate sends.
  scheduledTask = cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        await runHelpdeskRemindersNow();
      } catch (error) {
        console.error("[HelpdeskReminder] Cron run failed:", error.message);
      }
    },
    { timezone: "Asia/Kolkata" }
  );

  return scheduledTask;
};
