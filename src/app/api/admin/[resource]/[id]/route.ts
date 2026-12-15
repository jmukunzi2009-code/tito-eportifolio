import { NextResponse } from "next/server";
import { requireAdmin, validateCsrfToken } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import {
  ValidationError,
  applySlug,
  coerceRow,
  deleteRow,
  getRow,
  resolveResource,
  resolveTable,
  updateRow,
} from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string; id: string }> };
type Session = { adminId: number; email: string; name: string };

async function authorize(
  req: Request,
  mutating: boolean
): Promise<{ denied: Response | null; session: Session | null }> {
  let session: Session;
  try {
    session = await requireAdmin();
  } catch {
    return {
      denied: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
      session: null,
    };
  }
  if (mutating) {
    const token = req.headers.get("x-csrf-token") ?? "";
    if (!(await validateCsrfToken(token))) {
      return {
        denied: NextResponse.json(
          { error: "Your session token is invalid. Please sign in again." },
          { status: 403 }
        ),
        session,
      };
    }
  }
  return { denied: null, session };
}

export async function GET(req: Request, ctx: Ctx) {
  const { denied } = await authorize(req, false);
  if (denied) return denied;

  const { resource, id } = await ctx.params;
  const numericId = Number(id);
  if (!resolveTable(resource) || !Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Unknown record." }, { status: 404 });
  }
  const item = await getRow(resource, numericId);
  if (!item) return NextResponse.json({ error: "Record not found." }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PUT(req: Request, ctx: Ctx) {
  return update(req, ctx);
}

export async function PATCH(req: Request, ctx: Ctx) {
  return update(req, ctx);
}

async function update(req: Request, ctx: Ctx) {
  const { denied, session } = await authorize(req, true);
  if (denied) return denied;

  const { resource, id } = await ctx.params;
  const meta = resolveResource(resource);
  const numericId = Number(id);
  if (!meta || !resolveTable(resource) || !Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Unknown record." }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  try {
    const data = coerceRow(meta, body, { requireMandatory: false });
    await applySlug(resource, data, numericId);
    const item = await updateRow(resource, numericId, data);
    if (!item) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    await recordAudit({
      adminId: session?.adminId,
      adminEmail: session?.email,
      action: "update",
      entity: resource,
      entityId: numericId,
      detail: meta.singular,
    });
    return NextResponse.json({ item });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin:${resource}] update ${id} failed`, error);
    return NextResponse.json({ error: "Could not update the record." }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const { denied, session } = await authorize(req, true);
  if (denied) return denied;

  const { resource, id } = await ctx.params;
  const numericId = Number(id);
  if (!resolveTable(resource) || !Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Unknown record." }, { status: 404 });
  }

  try {
    await deleteRow(resource, numericId);
    await recordAudit({
      adminId: session?.adminId,
      adminEmail: session?.email,
      action: "delete",
      entity: resource,
      entityId: numericId,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`[admin:${resource}] delete ${id} failed`, error);
    return NextResponse.json({ error: "Could not delete the record." }, { status: 500 });
  }
}

