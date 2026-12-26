import nodemailer from "nodemailer";

let transporter = null;
let customSenderOverride = null;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        }
      : undefined,
  });

  return transporter;
};

/**
 * Override email dispatch in unit/integration tests. Pass null to restore default behavior.
 */
export const setHelpdeskEmailSender = (fn) => {
  customSenderOverride = fn;
};

export const isHelpdeskEmailDisabled = () => {
  if (process.env.DISABLE_HELPDESK_EMAILS === "true") {
    return true;
  }
  if (
    !customSenderOverride &&
    (process.env.NODE_ENV === "test" || Boolean(process.env.NODE_TEST_CONTEXT))
  ) {
    return true;
  }
  return false;
};

/**
 * Send a Module 3 email via nodemailer (throws on transport error unless disabled/skipped).
 */
export const sendHelpdeskEmail = async ({ to, subject, text }) => {
  if (!to || isHelpdeskEmailDisabled()) {
    return { skipped: true };
  }

  if (customSenderOverride) {
    return await customSenderOverride({ to, subject, text });
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return { skipped: true };
  }

  const mailTransporter = getTransporter();
  return await mailTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });
};

/**
 * Best-effort email dispatch that logs errors and never fails an API request.
 */
export const safeSendHelpdeskEmail = async ({ to, subject, text }) => {
  try {
    return await sendHelpdeskEmail({ to, subject, text });
  } catch (error) {
    console.error("[HelpdeskMailer] Email delivery failed:", error.message);
    return { failed: true, error: error.message };
  }
};
