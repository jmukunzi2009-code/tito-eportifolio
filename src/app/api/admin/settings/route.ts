import { NextResponse } from "next/server";
import { requireAdmin, validateCsrfToken } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { saveSiteSetting } from "@/lib/admin/server";
import { getSiteSettings } from "@/lib/queries";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_MAINTENANCE,
  DEFAULT_SEO,
  type AppearanceSettings,
  type MaintenanceSettings,
  type SeoSettings,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function asString(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

function asOptionalUrl(value: unknown): string | null {
  const s = asString(value, 500);
  return s === "" ? null : s;
}

function sanitizeAppearance(
  input: Record<string, unknown>,
  base: AppearanceSettings
): AppearanceSettings {
  const primary = asString(input.primary_color ?? base.primary_color, 7);
  const accent = asString(input.accent_color ?? base.accent_color, 7);
  const font = input.heading_font === "editorial" ? "editorial" : "display";
  return {
    logo_text: asString(input.logo_text ?? base.logo_text, 60) || base.logo_text,
    logo_url: asOptionalUrl(input.logo_url ?? base.logo_url),
    favicon_url: asOptionalUrl(input.favicon_url ?? base.favicon_url),
    primary_color: HEX.test(primary) ? primary : base.primary_color,
    accent_color: HEX.test(accent) ? accent : base.accent_color,
    heading_font: font,
    footer_tagline: asString(input.footer_tagline ?? base.footer_tagline, 400),
    footer_quote: asString(input.footer_quote ?? base.footer_quote, 400),
    footer_note: asString(input.footer_note ?? base.footer_note, 200),
  };
}

function sanitizeSeo(
  input: Record<string, unknown>,
  base: SeoSettings
): SeoSettings {
  return {
    default_title: asString(input.default_title ?? base.default_title, 160),
    title_template: asString(input.title_template ?? base.title_template, 160),
    meta_description: asString(input.meta_description ?? base.meta_description, 320),
    social_description: asString(
      input.social_description ?? base.social_description,
      320
    ),
    og_image_url: asOptionalUrl(input.og_image_url ?? base.og_image_url),
    canonical_base_url: asString(
      input.canonical_base_url ?? base.canonical_base_url,
      200
    ),
    indexable:
      typeof input.indexable === "boolean" ? input.indexable : base.indexable,
  };
}

function sanitizeMaintenance(
  input: Record<string, unknown>,
  base: MaintenanceSettings
): MaintenanceSettings {
  return {
    enabled:
      typeof input.enabled === "boolean" ? input.enabled : base.enabled,
    message: asString(input.message ?? base.message, 400) || base.message,
  };
}

async function authorize(req: Request, mutating: boolean): Promise<Response | null> {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (mutating) {
    const token = req.headers.get("x-csrf-token") ?? "";
    if (!(await validateCsrfToken(token))) {
      return NextResponse.json(
        { error: "Your session token is invalid. Please sign in again." },
        { status: 403 }
      );
    }
  }
  return null;
}

export async function GET(req: Request) {
  const denied = await authorize(req, false);
  if (denied) return denied;
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const denied = await authorize(req, true);
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const current = await getSiteSettings();

  const appearance = sanitizeAppearance(
    (body.appearance as Record<string, unknown>) ?? {},
    current.appearance ?? DEFAULT_APPEARANCE
  );
  const seo = sanitizeSeo(
    (body.seo as Record<string, unknown>) ?? {},
    current.seo ?? DEFAULT_SEO
  );
  const maintenance = sanitizeMaintenance(
    (body.maintenance as Record<string, unknown>) ?? {},
    current.maintenance ?? DEFAULT_MAINTENANCE
  );

  try {
    await saveSiteSetting("appearance", appearance as unknown as Record<string, unknown>);
    await saveSiteSetting("seo", seo as unknown as Record<string, unknown>);
    await saveSiteSetting(
      "maintenance",
      maintenance as unknown as Record<string, unknown>
    );
  } catch (error) {
    console.error("[admin:settings] save failed", error);
    return NextResponse.json({ error: "Could not save settings." }, { status: 500 });
  }

  const session = await requireAdmin().catch(() => null);
  await recordAudit({
    adminId: session?.adminId,
    adminEmail: session?.email,
    action: "update",
    entity: "settings",
    detail: "Updated appearance, SEO and maintenance settings",
  });

  return NextResponse.json({ settings: { appearance, seo, maintenance } });
}
