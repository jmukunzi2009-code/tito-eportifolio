import { NextResponse } from "next/server";
import { requireAdmin, validateCsrfToken } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import {
  ValidationError,
  applySlug,
  coerceRow,
  getSingleton,
  insertRow,
  listRows,
  resolveResource,
  resolveTable,
  upsertSingleton,
} from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string }> };
type Session = { adminId: number; email: string; name: string };

/**
 * Returns { denied } when the request must be rejected (denied is the Response),
 * otherwise { session } for the authenticated administrator.
 */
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

  const { resource } = await ctx.params;
  const config = resolveTable(resource);
  const meta = resolveResource(resource);
  if (!config || !meta) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }

  if (config.singularId) {
    const item = await getSingleton(resource);
    return NextResponse.json({ item });
  }
  const items = await listRows(resource);
  return NextResponse.json({ items });
}

export async function POST(req: Request, ctx: Ctx) {
  const { denied, session } = await authorize(req, true);
  if (denied) return denied;

  const { resource } = await ctx.params;
  const config = resolveTable(resource);
  const meta = resolveResource(resource);
  if (!config || !meta) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }
  if (meta.readOnly) {
    return NextResponse.json({ error: "This resource is read-only." }, { status: 405 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  try {
    const data = coerceRow(meta, body, { requireMandatory: true });
    if (config.singularId) {
      const item = await upsertSingleton(resource, data);
      await recordAudit({
        adminId: session?.adminId,
        adminEmail: session?.email,
        action: "update",
        entity: resource,
        detail: "Updated settings",
      });
      return NextResponse.json({ item });
    }
    await applySlug(resource, data);
    const item = await insertRow(resource, data);
    await recordAudit({
      adminId: session?.adminId,
      adminEmail: session?.email,
      action: "create",
      entity: resource,
      entityId: typeof item?.id === "number" ? item.id : null,
      detail: meta.singular,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin:${resource}] create failed`, error);
    return NextResponse.json({ error: "Could not save the record." }, { status: 500 });
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  const { denied, session } = await authorize(req, true);
  if (denied) return denied;

  const { resource } = await ctx.params;
  const config = resolveTable(resource);
  const meta = resolveResource(resource);
  if (!config || !meta) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }
  if (!config.singularId) {
    return NextResponse.json(
      { error: "Use /api/admin/{resource}/{id} to update a record." },
      { status: 405 }
    );
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  try {
    const data = coerceRow(meta, body, { requireMandatory: true });
    const item = await upsertSingleton(resource, data);
    await recordAudit({
      adminId: session?.adminId,
      adminEmail: session?.email,
      action: "update",
      entity: resource,
      detail: meta.singular,
    });
    return NextResponse.json({ item });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin:${resource}] update failed`, error);
    return NextResponse.json({ error: "Could not save the record." }, { status: 500 });
  }
}

