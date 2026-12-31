import nodemailer from "nodemailer";

let transporter = null;
let customEmailSender = null;

export const setExamEmailSender = (senderFn) => {
  customEmailSender = typeof senderFn === "function" ? senderFn : null;
};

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

export const isEmailSendingDisabled = () => {
  return (
    process.env.NODE_ENV === "test" ||
    process.env.DISABLE_EXAM_EMAILS === "true" ||
    Boolean(process.env.NODE_TEST_CONTEXT)
  );
};

export const sendExamReminderEmail = async (to, subject, text) => {
  if (customEmailSender) {
    return customEmailSender(to, subject, text);
  }

  if (isEmailSendingDisabled() || !process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return { skipped: true };
  }

  const mailTransporter = getTransporter();
  return mailTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });
};
