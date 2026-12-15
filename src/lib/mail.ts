// Server-only module — never import from a Client Component.
import nodemailer from "nodemailer";

/**
 * Nodemailer transport over Resend SMTP.
 * Credentials are read from the server environment only — never bundled
 * into client JavaScript.
 */
function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * Send a contact notification. Returns { ok, error } — callers must not
 * report success when this fails.
 */
export async function sendContactNotification(
  payload: ContactEmailPayload
): Promise<{ ok: boolean; error?: string }> {
  const transport = getTransport();
  if (!transport) {
    return { ok: false, error: "Email transport is not configured." };
  }

  const to = process.env.SUPER_ADMIN_EMAIL ?? "mugishatito44@gmail.com";
  const from = process.env.EMAIL_FROM ?? "Tito ePortfolio <onboarding@resend.dev>";

  try {
    await transport.sendMail({
      from,
      to,
      replyTo: payload.email,
      subject: `[Portfolio] ${payload.subject}`,
      text: `New message from ${payload.name} <${payload.email}>\n\n${payload.message}`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#101010">
          <h2 style="margin:0 0 4px">New portfolio message</h2>
          <p style="color:#777;margin:0 0 16px">${escapeHtml(payload.subject)}</p>
          <p><strong>From:</strong> ${escapeHtml(payload.name)} &lt;${escapeHtml(
            payload.email
          )}&gt;</p>
          <hr style="border:none;border-top:1px solid #e6e6e2;margin:16px 0" />
          <p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>
        </div>
      `,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    return { ok: false, error: message };
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Send the administrator password-reset link. Returns { ok, error }.
 */
export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string
): Promise<{ ok: boolean; error?: string }> {
  const transport = getTransport();
  if (!transport) {
    return { ok: false, error: "Email transport is not configured." };
  }

  const from = process.env.EMAIL_FROM ?? "Tito ePortfolio <onboarding@resend.dev>";

  try {
    await transport.sendMail({
      from,
      to,
      subject: "[Mugisha Tito] Reset your administrator password",
      text: `A password reset was requested for your administrator account.\n\nReset your password: ${resetUrl}\n\nThis link expires in 30 minutes. If you did not request this, you can ignore this email.`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#101010">
          <h2 style="margin:0 0 8px">Reset your administrator password</h2>
          <p style="color:#555">A password reset was requested for your administrator account.</p>
          <p style="margin:20px 0">
            <a href="${resetUrl}" style="display:inline-block;background:#176B50;color:#ffffff;padding:12px 22px;border-radius:9999px;text-decoration:none;font-weight:600">Reset password</a>
          </p>
          <p style="color:#777;font-size:13px">This link expires in 30 minutes. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    return { ok: false, error: message };
  }
}

export interface ContactReplyPayload {
  to: string;
  subject: string;
  body: string;
}

/**
 * Send a reply from the administrator to a visitor who used the contact form.
 * Returns { ok, error } — callers must not report success when this fails.
 */
export async function sendContactReply(
  payload: ContactReplyPayload
): Promise<{ ok: boolean; error?: string }> {
  const transport = getTransport();
  if (!transport) {
    return { ok: false, error: "Email transport is not configured." };
  }

  const from = process.env.EMAIL_FROM ?? "Tito ePortfolio <onboarding@resend.dev>";
  const replyTo = process.env.SUPER_ADMIN_EMAIL ?? "mugishatito44@gmail.com";
  const subject = payload.subject.toLowerCase().startsWith("re:")
    ? payload.subject
    : `Re: ${payload.subject}`;

  try {
    await transport.sendMail({
      from,
      to: payload.to,
      replyTo,
      subject,
      text: payload.body,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#101010">
          <p style="white-space:pre-wrap">${escapeHtml(payload.body).replace(/\n/g, "<br />")}</p>
        </div>
      `,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    return { ok: false, error: message };
  }
}
