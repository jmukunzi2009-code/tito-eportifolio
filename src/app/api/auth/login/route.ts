import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  checkRateLimit,
  createSession,
  generateCsrfToken,
  recordLoginAttempt,
  sessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { recordAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { email, password } = body as { email?: string; password?: string };

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const identifier = email.trim().toLowerCase();

  // Rate limit
  const allowed = await checkRateLimit(identifier);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  const admin = await queryOne<{ id: number; email: string; password_hash: string }>(
    "SELECT id, email, password_hash FROM admins WHERE email = $1",
    [identifier]
  );

  if (!admin) {
    await recordLoginAttempt(identifier, false);
    await recordAudit({
      action: "login_failed",
      entity: "auth",
      detail: `Unknown email: ${identifier}`,
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const ok = await verifyPassword(password, admin.password_hash);
  if (!ok) {
    await recordLoginAttempt(identifier, false);
    await recordAudit({
      adminEmail: identifier,
      action: "login_failed",
      entity: "auth",
      detail: "Incorrect password",
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await recordLoginAttempt(identifier, true);
  await recordAudit({
    adminId: admin.id,
    adminEmail: identifier,
    action: "login",
    entity: "auth",
    detail: "Signed in",
  });

  const token = await createSession(admin.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());

  // Double-submit CSRF cookie — readable by the admin client so it can be
  // echoed back in the x-csrf-token header. Not itself a credential.
  const csrf = generateCsrfToken();
  cookieStore.set("csrf_token", csrf, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor((1000 * 60 * 60 * 24 * 7) / 1000),
  });

  return NextResponse.json({ ok: true, csrf });
}
