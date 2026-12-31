import cron from "node-cron";
import pool from "../config/db.js";
import { sendExamReminderEmail } from "../utils/examMailer.js";
import { addDaysToDateStr, getTodayIST } from "../utils/examValidation.js";

let scheduledTask = null;

export const runExamRemindersNow = async (referenceDate = null, options = {}) => {
  const today = referenceDate || getTodayIST();
  const oneDayAhead = addDaysToDateStr(today, 1);
  const threeDaysAhead = addDaysToDateStr(today, 3);
  const sendEmail = options.sendEmail || sendExamReminderEmail;

  const extraConditions = [];
  const params = [today, oneDayAhead, threeDaysAhead];

  if (Array.isArray(options.examDateIds) && options.examDateIds.length > 0) {
    params.push(options.examDateIds);
    extraConditions.push(`d.id = ANY($${params.length}::UUID[])`);
  }
  if (Array.isArray(options.userIds) && options.userIds.length > 0) {
    params.push(options.userIds);
    extraConditions.push(`p.id = ANY($${params.length}::UUID[])`);
  }

  const extraWhere =
    extraConditions.length > 0 ? `AND ${extraConditions.join(" AND ")}` : "";

  const res = await pool.query(
    `SELECT
      d.id AS exam_date_id,
      d.date_type,
      TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
      d.official_link,
      (d.date - $1::DATE)::int AS days_before,
      e.id AS exam_id,
      e.name AS exam_name,
      e.short_name AS exam_short_name,
      p.id AS user_id,
      p.email,
      p.full_name
     FROM public.exam_dates d
     INNER JOIN public.exams e ON e.id = d.exam_id
     INNER JOIN public.follows f ON f.exam_id = e.id
     INNER JOIN public.profiles p ON p.id = f.user_id
     LEFT JOIN public.reminder_log rl
       ON rl.user_id = p.id
      AND rl.exam_date_id = d.id
      AND rl.days_before = (d.date - $1::DATE)::int
     WHERE e.status = 'published'
       AND d.date_type IN ('last_date', 'exam', 'admit_card')
       AND d.date IN ($2::DATE, $3::DATE)
       AND rl.id IS NULL
       ${extraWhere}
     ORDER BY d.date ASC, e.name ASC;`,
    params
  );

  let sentCount = 0;
  let skippedEmail = 0;
  let skippedDuplicate = 0;

  for (const row of res.rows) {
    const claim = await pool.query(
      `INSERT INTO public.reminder_log (user_id, exam_date_id, days_before)
       VALUES ($1::UUID, $2::UUID, $3)
       ON CONFLICT (user_id, exam_date_id, days_before) DO NOTHING
       RETURNING id;`,
      [row.user_id, row.exam_date_id, row.days_before]
    );

    if (claim.rowCount === 0) {
      skippedDuplicate += 1;
      continue;
    }

    const logId = claim.rows[0].id;
    const subject = `Exam Reminder: ${row.exam_name} (${row.date_type}) in ${row.days_before} day(s)`;
    const text = [
      `Hello ${row.full_name || "Student"},`,
      "",
      `Exam: ${row.exam_name}${row.exam_short_name ? ` (${row.exam_short_name})` : ""}`,
      `Event: ${row.date_type}`,
      `Date: ${row.date}`,
      `Official Link: ${row.official_link}`,
    ].join("\n");

    try {
      const dispatch = await sendEmail(row.email, subject, text);
      if (dispatch && dispatch.skipped === true) {
        // Release claim when SMTP is disabled/unconfigured so reminders are not lost
        await pool.query(`DELETE FROM public.reminder_log WHERE id = $1::UUID;`, [logId]);
        skippedEmail += 1;
      } else {
        sentCount += 1;
      }
    } catch (err) {
      // Remove log entry if email dispatch fails so it can retry
      await pool.query(`DELETE FROM public.reminder_log WHERE id = $1::UUID;`, [logId]);
      console.error(
        `[ExamReminder] Failed to send email to user ${row.user_id}:`,
        err.message
      );
    }
  }

  return {
    checkedDate: today,
    pendingMatches: res.rows.length,
    sentCount,
    skippedEmail,
    skippedDuplicate,
  };
};

export const initExamReminderCron = () => {
  if (
    process.env.NODE_ENV === "test" ||
    process.env.ENABLE_EXAM_REMINDER_CRON === "false" ||
    Boolean(process.env.NODE_TEST_CONTEXT)
  ) {
    return null;
  }

  if (scheduledTask) return scheduledTask;

  scheduledTask = cron.schedule(
    "0 8 * * *",
    async () => {
      try {
        await runExamRemindersNow();
      } catch (err) {
        console.error("[ExamReminder] Cron run failed:", err.message);
      }
    },
    { timezone: "Asia/Kolkata" }
  );

  return scheduledTask;
};
