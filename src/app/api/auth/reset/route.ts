import { NextResponse } from "next/server";
import { resetPasswordWithToken } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_LENGTH = 10;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

/**
 * Complete a password reset using a single-use token.
 *
 * The reset token itself is the credential for this endpoint (it is random,
 * hashed at rest and expires after 30 minutes), so a CSRF double-submit cookie
 * is not required here.
 */
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as
    | { token?: string; newPassword?: string; confirmPassword?: string }
    | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const token = (body.token ?? "").trim();
  const newPassword = body.newPassword ?? "";
  const confirmPassword = body.confirmPassword ?? "";

  if (!token) {
    return NextResponse.json(
      { error: "This reset link is missing its token." },
      { status: 400 }
    );
  }
  if (newPassword.length < MIN_LENGTH) {
    return NextResponse.json(
      { error: `Your new password must be at least ${MIN_LENGTH} characters.` },
      { status: 400 }
    );
  }
  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { error: "The new password and confirmation do not match." },
      { status: 400 }
    );
  }

  const result = await resetPasswordWithToken(token, newPassword);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await recordAudit({
    action: "reset",
    entity: "auth",
    detail: "Password reset completed with a one-time token",
  });

  return NextResponse.json({ ok: true });
}
