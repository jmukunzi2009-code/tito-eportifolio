import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getPool, queryOne } from "@/lib/db";

const SESSION_COOKIE = "admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const SALT_ROUNDS = 12;

/* ---------------- Password hashing ---------------- */

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/* ---------------- CSRF ---------------- */

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function validateCsrfToken(token: string): Promise<boolean> {
  const cookieStore = await cookies();
  const stored = cookieStore.get("csrf_token")?.value;
  if (!stored || !token) return false;
  return crypto.timingSafeEqual(Buffer.from(stored), Buffer.from(token));
}

/* ---------------- Sessions ---------------- */

function generateSessionToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

export async function createSession(adminId: number): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await getPool().query(
    "INSERT INTO admin_sessions (admin_id, token, expires_at) VALUES ($1, $2, $3)",
    [adminId, token, expiresAt]
  );
  return token;
}

export async function getSession(): Promise<{ adminId: number; email: string; name: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await queryOne<{
    admin_id: number;
    expires_at: Date;
    email: string;
    name: string;
  }>(
    `SELECT s.admin_id, s.expires_at, a.email, a.name
     FROM admin_sessions s
     JOIN admins a ON a.id = s.admin_id
     WHERE s.token = $1`,
    [token]
  );

  if (!session) return null;
  if (new Date(session.expires_at) < new Date()) {
    await getPool().query("DELETE FROM admin_sessions WHERE token = $1", [token]);
    return null;
  }
  return { adminId: session.admin_id, email: session.email, name: session.name };
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await getPool().query("DELETE FROM admin_sessions WHERE token = $1", [token]);
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;

/* ---------------- Authorization ---------------- */

export async function requireAdmin(): Promise<{ adminId: number; email: string; name: string }> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

/* ---------------- Rate limiting (login) ---------------- */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function checkRateLimit(identifier: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const res = await queryOne<{ count: string }>(
    "SELECT COUNT(*)::int AS count FROM login_attempts WHERE identifier = $1 AND success = false AND created_at > $2",
    [identifier, since]
  );
  return Number(res?.count ?? 0) < MAX_ATTEMPTS;
}

export async function recordLoginAttempt(identifier: string, success: boolean): Promise<void> {
  await getPool().query(
    "INSERT INTO login_attempts (identifier, success) VALUES ($1, $2)",
    [identifier, success]
  );
}

/* ---------------- Password management ---------------- */

export async function getAdminByEmail(
  email: string
): Promise<{ id: number; name: string; email: string; password_hash: string } | null> {
  return queryOne<{
    id: number;
    name: string;
    email: string;
    password_hash: string;
  }>("SELECT id, name, email, password_hash FROM admins WHERE email = $1", [
    email,
  ]);
}

/** Delete every session for an admin except the one currently in use. */
async function invalidateOtherSessions(adminId: number): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await getPool().query(
      "DELETE FROM admin_sessions WHERE admin_id = $1 AND token <> $2",
      [adminId, token]
    );
  } else {
    await getPool().query("DELETE FROM admin_sessions WHERE admin_id = $1", [
      adminId,
    ]);
  }
}

export async function changePassword(
  adminId: number,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = await queryOne<{ password_hash: string }>(
    "SELECT password_hash FROM admins WHERE id = $1",
    [adminId]
  );
  if (!admin) return { ok: false, error: "Account not found." };

  const valid = await verifyPassword(currentPassword, admin.password_hash);
  if (!valid) {
    return { ok: false, error: "Your current password is incorrect." };
  }

  await getPool().query(
    "UPDATE admins SET password_hash = $1, updated_at = NOW() WHERE id = $2",
    [await hashPassword(newPassword), adminId]
  );
  await invalidateOtherSessions(adminId);
  return { ok: true };
}

const RESET_TTL_MS = 1000 * 30 * 60; // 30 minutes

/**
 * Create a single-use password reset token.
 * Returns the raw token (to be emailed) or null when the account does not exist.
 */
export async function issuePasswordReset(email: string): Promise<string | null> {
  const admin = await getAdminByEmail(email);
  if (!admin) return null;

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  // Only one active token per admin.
  await getPool().query("DELETE FROM password_reset_tokens WHERE admin_id = $1", [
    admin.id,
  ]);
  await getPool().query(
    "INSERT INTO password_reset_tokens (admin_id, token_hash, expires_at) VALUES ($1, $2, $3)",
    [admin.id, tokenHash, expiresAt]
  );
  return token;
}

export async function resetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (!token) return { ok: false, error: "Missing reset token." };

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = await queryOne<{
    id: number;
    admin_id: number;
    expires_at: Date;
    used_at: Date | null;
  }>(
    "SELECT id, admin_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = $1",
    [tokenHash]
  );

  if (!row) {
    return { ok: false, error: "This reset link is invalid or has expired." };
  }
  if (row.used_at) {
    return { ok: false, error: "This reset link has already been used." };
  }
  if (new Date(row.expires_at) < new Date()) {
    return { ok: false, error: "This reset link is invalid or has expired." };
  }

  await getPool().query(
    "UPDATE admins SET password_hash = $1, updated_at = NOW() WHERE id = $2",
    [await hashPassword(newPassword), row.admin_id]
  );
  await getPool().query(
    "UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1",
    [row.id]
  );
  // Force a fresh sign-in everywhere.
  await getPool().query("DELETE FROM admin_sessions WHERE admin_id = $1", [
    row.admin_id,
  ]);
  return { ok: true };
}

