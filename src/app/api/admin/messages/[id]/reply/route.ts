import { NextResponse } from "next/server";
import { requireAdmin, validateCsrfToken } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
import { recordAudit } from "@/lib/audit";
import { sendContactReply } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const MAX_LENGTH = 5000;

/**
 * Send a reply to the visitor who submitted a contact message, then record it
 * on the message. Nothing is marked as replied unless the email actually sends.
 */
export async function POST(req: Request, ctx: Ctx) {
  let session: { adminId: number; email: string; name: string };
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const token = req.headers.get("x-csrf-token") ?? "";
  if (!(await validateCsrfToken(token))) {
    return NextResponse.json(
      { error: "Your session token is invalid. Please sign in again." },
      { status: 403 }
    );
  }

  const { id } = await ctx.params;
  const messageId = Number(id);
  if (!Number.isFinite(messageId)) {
    return NextResponse.json({ error: "Unknown message." }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as { body?: string } | null;
  const replyBody = (body?.body ?? "").trim();
  if (!replyBody) {
    return NextResponse.json({ error: "Please write a reply before sending." }, { status: 400 });
  }
  if (replyBody.length > MAX_LENGTH) {
    return NextResponse.json(
      { error: `Replies must be ${MAX_LENGTH} characters or fewer.` },
      { status: 400 }
    );
  }

  const message = await queryOne<{ id: number; email: string; subject: string }>(
    "SELECT id, email, subject FROM contact_messages WHERE id = $1",
    [messageId]
  );
  if (!message) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const result = await sendContactReply({
    to: message.email,
    subject: message.subject,
    body: replyBody,
  });

  if (!result.ok) {
    await recordAudit({
      adminId: session.adminId,
      adminEmail: session.email,
      action: "reply_failed",
      entity: "messages",
      entityId: messageId,
      detail: result.error ?? "Email delivery failed",
    });
    return NextResponse.json(
      { error: result.error ?? "Could not send the reply." },
      { status: 502 }
    );
  }

  const updated = await queryOne(
    `UPDATE contact_messages
        SET reply_body = $1, replied_at = NOW(), is_read = TRUE
      WHERE id = $2
      RETURNING id, reply_body, replied_at, is_read`,
    [replyBody, messageId]
  );

  await recordAudit({
    adminId: session.adminId,
    adminEmail: session.email,
    action: "reply",
    entity: "messages",
    entityId: messageId,
    detail: `Replied to ${message.email}`,
  });

  return NextResponse.json({ ok: true, item: updated });
}

/** Clear a stored reply (does not unsend the email). */
export async function DELETE(req: Request, ctx: Ctx) {
  let session: { adminId: number; email: string; name: string };
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const token = req.headers.get("x-csrf-token") ?? "";
  if (!(await validateCsrfToken(token))) {
    return NextResponse.json(
      { error: "Your session token is invalid. Please sign in again." },
      { status: 403 }
    );
  }

  const { id } = await ctx.params;
  const messageId = Number(id);
  if (!Number.isFinite(messageId)) {
    return NextResponse.json({ error: "Unknown message." }, { status: 404 });
  }

  await query(
    "UPDATE contact_messages SET reply_body = NULL, replied_at = NULL WHERE id = $1",
    [messageId]
  );

  await recordAudit({
    adminId: session.adminId,
    adminEmail: session.email,
    action: "update",
    entity: "messages",
    entityId: messageId,
    detail: "Cleared stored reply",
  });

  return NextResponse.json({ ok: true });
}
