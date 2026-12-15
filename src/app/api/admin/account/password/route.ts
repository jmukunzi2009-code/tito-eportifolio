import { NextResponse } from "next/server";
import {
  changePassword,
  requireAdmin,
  validateCsrfToken,
} from "@/lib/auth";
import { recordAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_LENGTH = 10;

export async function POST(req: Request) {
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

  const body = (await req.json().catch(() => null)) as
    | { currentPassword?: string; newPassword?: string; confirmPassword?: string }
    | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const currentPassword = body.currentPassword ?? "";
  const newPassword = body.newPassword ?? "";
  const confirmPassword = body.confirmPassword ?? "";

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
  if (newPassword === currentPassword) {
    return NextResponse.json(
      { error: "Please choose a password different from your current one." },
      { status: 400 }
    );
  }

  const result = await changePassword(
    session.adminId,
    currentPassword,
    newPassword
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await recordAudit({
    adminId: session.adminId,
    adminEmail: session.email,
    action: "password_change",
    entity: "account",
    detail: "Password changed from the dashboard",
  });

  return NextResponse.json({ ok: true });
}
