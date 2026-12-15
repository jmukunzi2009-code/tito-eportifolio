import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { isValidEmail } from "@/lib/utils";
import { sendContactNotification } from "@/lib/mail";

/**
 * Contact endpoint.
 * - Inserts the message into Neon.
 * - Sends a notification through Resend SMTP (server-side credentials only).
 * - Never reports a false success if the message cannot be stored.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again later." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as
    | {
        name?: string;
        email?: string;
        subject?: string;
        message?: string;
        website?: string;
      }
    | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Silently accept without storing.
  if (body.website) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const subject = (body.subject ?? "").trim();
  const message = (body.message ?? "").trim();

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) {
    errors.name = "Please enter your name (2–120 characters).";
  }
  if (!isValidEmail(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }
  if (subject.length < 2 || subject.length > 160) {
    errors.subject = "Please enter a subject (2–160 characters).";
  }
  if (message.length < 10 || message.length > 5000) {
    errors.message = "Please write a message (10–5000 characters).";
  }

  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Validation failed.", errors }, { status: 400 });
  }

  try {
    await getPool().query(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)",
      [name, email, subject, message]
    );
  } catch {
    return NextResponse.json(
      { error: "Your message could not be saved. Please try again shortly." },
      { status: 500 }
    );
  }

  const notification = await sendContactNotification({
    name,
    email,
    subject,
    message,
  });

  return NextResponse.json({
    ok: true,
    emailSent: notification.ok,
    warning: notification.ok
      ? undefined
      : "Your message was saved, but the email notification could not be delivered.",
  });
}
