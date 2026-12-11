import nodemailer, { type Transporter } from "nodemailer";

/**
 * SMTP для писем «Умножай-ки». Используем тот же ящик, что и в
 * cozy-recipes: project1975@list.ru на smtp.mail.ru (порт 465, SSL).
 * Пароль — «пароль приложения», а не основной пароль почты.
 */
const DEFAULT_SMTP_HOST = "smtp.mail.ru";
const DEFAULT_SMTP_PORT = 465;

const globalStore = globalThis as typeof globalThis & {
  __umnozhaykaMailer?: Transporter;
};

function smtpUser(): string {
  return process.env.SMTP_USER?.trim() ?? "";
}

function smtpPassword(): string {
  return (
    process.env.SMTP_PASS?.trim() ||
    process.env.SMTP_PASSWORD?.trim() ||
    ""
  );
}

/** Настроена ли отправка писем. */
export function isEmailConfigured(): boolean {
  return Boolean(smtpUser() && smtpPassword());
}

function getTransport(): Transporter {
  if (globalStore.__umnozhaykaMailer) {
    return globalStore.__umnozhaykaMailer;
  }

  const port = Number(process.env.SMTP_PORT?.trim() || DEFAULT_SMTP_PORT);

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || DEFAULT_SMTP_HOST,
    port: Number.isFinite(port) ? port : DEFAULT_SMTP_PORT,
    secure: port === 465,
    auth: {
      user: smtpUser(),
      pass: smtpPassword(),
    },
  });

  globalStore.__umnozhaykaMailer = transport;
  return transport;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Отправляет письмо через SMTP.
 * Бросает ошибку, если SMTP не настроен или сервер не принял письмо.
 */
export async function sendEmail(
  to: string,
  subject: string,
  text: string,
): Promise<void> {
  if (!isEmailConfigured()) {
    throw new Error("SMTP не настроен");
  }

  const from = process.env.SMTP_FROM?.trim() || smtpUser();

  const info = await getTransport().sendMail({
    from,
    to,
    subject,
    text,
    html: `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`,
  });

  console.info("[email] Письмо отправлено", to, info.messageId);
}
