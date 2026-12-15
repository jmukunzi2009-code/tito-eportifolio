import { NextResponse } from "next/server";
import { issuePasswordReset } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mail";
import { recordAudit } from "@/lib/audit";
import { isValidEmail } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 15 * 60 * 1000;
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
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as { email?: string } | null;
  const email = (body?.email ?? "").trim().toLowerCase();

  // Always answer generically so the endpoint cannot be used to enumerate accounts.
  const generic = NextResponse.json({
    ok: true,
    message:
      "If that email belongs to an administrator account, a reset link is on its way.",
  });

  if (!isValidEmail(email)) return generic;

  const token = await issuePasswordReset(email);
  if (!token) {
    await recordAudit({
      adminEmail: email,
      action: "reset",
      entity: "auth",
      detail: "Reset requested for unknown account",
    });
    return generic;
  }

  const origin =
    req.headers.get("origin") ??
    new URL(req.url).origin ??
    "http://localhost:3000";
  const resetUrl = `${origin}/admin/reset?token=${token}`;

  const delivery = await sendPasswordResetEmail(email, resetUrl);

  await recordAudit({
    adminEmail: email,
    action: "reset",
    entity: "auth",
    detail: delivery.ok
      ? "Reset link sent"
      : `Reset link could not be emailed: ${delivery.error ?? "unknown"}`,
  });

  return generic;
}
