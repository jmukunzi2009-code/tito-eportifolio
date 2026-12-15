/**
 * Server-only admin CRUD helpers.
 *
 * Table names live here (never shipped to the client). Column identifiers are
 * drawn from the trusted field registry, so they are safe to interpolate;
 * every value is passed as a parameter.
 */
import { getPool, query, queryOne } from "@/lib/db";
import { ADMIN_RESOURCES, type AdminField, type AdminResource } from "@/lib/admin/fields";
import { slugify } from "@/lib/utils";

interface TableConfig {
  table: string;
  orderBy: string;
  slugFrom?: string;
  singularId?: boolean;
  hasUpdatedAt?: boolean;
}

export const ADMIN_TABLES: Record<string, TableConfig> = {
  profile: { table: "profiles", orderBy: "id ASC", singularId: true, hasUpdatedAt: true },
  hero: { table: "hero_settings", orderBy: "id ASC", singularId: true, hasUpdatedAt: true },
  education: { table: "education", orderBy: "sort_order ASC, id ASC" },
  experiences: { table: "experiences", orderBy: "sort_order ASC, id ASC" },
  projects: {
    table: "projects",
    orderBy: "sort_order ASC, created_at DESC",
    slugFrom: "title",
    hasUpdatedAt: true,
  },
  media: { table: "media", orderBy: "sort_order ASC, created_at DESC" },
  collections: { table: "media_collections", orderBy: "sort_order ASC, id ASC" },
  certificates: { table: "certificates", orderBy: "sort_order ASC, issue_date DESC NULLS LAST" },
  achievements: { table: "achievements", orderBy: "sort_order ASC, date DESC NULLS LAST" },
  skills: { table: "skills", orderBy: "category ASC, sort_order ASC, id ASC" },
  social: { table: "social_links", orderBy: "sort_order ASC, id ASC" },
  messages: { table: "contact_messages", orderBy: "created_at DESC" },
};

export class ValidationError extends Error {}

export function resolveTable(key: string): TableConfig | null {
  return ADMIN_TABLES[key] ?? null;
}

export function resolveResource(key: string): AdminResource | null {
  return ADMIN_RESOURCES[key] ?? null;
}

/* ------------------------------------------------------------------ */
/* Value coercion                                                      */
/* ------------------------------------------------------------------ */

export function coerceRow(
  resource: AdminResource,
  body: Record<string, unknown>,
  { requireMandatory }: { requireMandatory: boolean }
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  for (const field of resource.fields) {
    if (field.readOnly) continue;
    const present = Object.prototype.hasOwnProperty.call(body, field.name);
    if (!present) {
      if (requireMandatory && field.required) {
        throw new ValidationError(`${field.label} is required.`);
      }
      continue;
    }
    const value = body[field.name];
    out[field.name] = coerceField(field, value);
  }

  if (requireMandatory) {
    for (const field of resource.fields) {
      if (field.required && (out[field.name] === null || out[field.name] === undefined)) {
        throw new ValidationError(`${field.label} is required.`);
      }
    }
  }

  return out;
}

function coerceField(field: AdminField, raw: unknown): unknown {
  switch (field.type) {
    case "number": {
      if (raw === "" || raw === null || raw === undefined) return null;
      const n = Number(raw);
      if (!Number.isFinite(n)) throw new ValidationError(`${field.label} must be a number.`);
      return n;
    }
    case "checkbox":
      return raw === true || raw === "true" || raw === "on" || raw === 1 || raw === "1";
    case "date": {
      if (raw === "" || raw === null || raw === undefined) return null;
      return String(raw);
    }
    case "list": {
      let items: string[];
      if (Array.isArray(raw)) {
        items = raw.map((v) => String(v).trim()).filter(Boolean);
      } else {
        items = String(raw ?? "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      }
      return JSON.stringify(items);
    }
    case "json": {
      if (raw === "" || raw === null || raw === undefined) return "[]";
      if (typeof raw === "string") {
        try {
          JSON.parse(raw);
        } catch {
          throw new ValidationError(`${field.label} must be valid JSON.`);
        }
        return raw;
      }
      return JSON.stringify(raw);
    }
    default: {
      if (raw === null || raw === undefined) return null;
      const str = String(raw).trim();
      return str === "" ? null : str;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Slug helpers                                                        */
/* ------------------------------------------------------------------ */

async function ensureUniqueSlug(
  table: string,
  base: string,
  ignoreId?: number
): Promise<string> {
  const root = base || "project";
  let candidate = root;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const rows = await query<{ id: number }>(
      `SELECT id FROM ${table} WHERE slug = $1`,
      [candidate]
    );
    const clash = rows.some((row) => row.id !== ignoreId);
    if (!clash) return candidate;
    candidate = `${root}-${attempt + 2}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function applySlug(
  key: string,
  data: Record<string, unknown>,
  ignoreId?: number
): Promise<void> {
  const config = resolveTable(key);
  if (!config?.slugFrom) return;
  const source = data[config.slugFrom];
  if (typeof source !== "string" || !source.trim()) return;
  data.slug = await ensureUniqueSlug(config.table, slugify(source), ignoreId);
}

/* ------------------------------------------------------------------ */
/* CRUD                                                                */
/* ------------------------------------------------------------------ */

export async function listRows(key: string): Promise<Record<string, unknown>[]> {
  const config = resolveTable(key);
  if (!config) return [];
  const limit = key === "messages" ? "LIMIT 200" : "";
  return query<Record<string, unknown>>(
    `SELECT * FROM ${config.table} ORDER BY ${config.orderBy} ${limit}`
  );
}

export async function getRow(
  key: string,
  id: number
): Promise<Record<string, unknown> | null> {
  const config = resolveTable(key);
  if (!config) return null;
  return queryOne<Record<string, unknown>>(
    `SELECT * FROM ${config.table} WHERE id = $1`,
    [id]
  );
}

export async function getSingleton(key: string): Promise<Record<string, unknown> | null> {
  const config = resolveTable(key);
  if (!config) return null;
  return queryOne<Record<string, unknown>>(
    `SELECT * FROM ${config.table} WHERE id = 1`
  );
}

/** Initial rows for a resource, shaped for the admin client components. */
export async function initialItemsFor(
  key: string
): Promise<Record<string, unknown>[]> {
  const config = resolveTable(key);
  if (!config) return [];
  if (config.singularId) {
    const item = await getSingleton(key);
    return item ? [item] : [];
  }
  return listRows(key);
}

export async function insertRow(
  key: string,
  data: Record<string, unknown>
): Promise<Record<string, unknown> | null> {
  const config = resolveTable(key);
  if (!config) return null;
  const columns = Object.keys(data);
  if (!columns.length) throw new ValidationError("No fields provided.");
  const placeholders = columns.map((_, i) => `$${i + 1}`);
  return queryOne<Record<string, unknown>>(
    `INSERT INTO ${config.table} (${columns.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING *`,
    Object.values(data)
  );
}

export async function updateRow(
  key: string,
  id: number,
  data: Record<string, unknown>
): Promise<Record<string, unknown> | null> {
  const config = resolveTable(key);
  if (!config) return null;
  const columns = Object.keys(data);
  if (!columns.length) throw new ValidationError("No fields provided.");
  const assignments = columns.map((col, i) => `${col} = $${i + 1}`);
  if (config.hasUpdatedAt) assignments.push("updated_at = NOW()");
  const params = Object.values(data);
  params.push(id);
  return queryOne<Record<string, unknown>>(
    `UPDATE ${config.table} SET ${assignments.join(", ")} WHERE id = $${params.length} RETURNING *`,
    params
  );
}

export async function upsertSingleton(
  key: string,
  data: Record<string, unknown>
): Promise<Record<string, unknown> | null> {
  const existing = await getSingleton(key);
  if (!existing) {
    return insertRow(key, { id: 1, ...data });
  }
  return updateRow(key, 1, data);
}

export async function deleteRow(key: string, id: number): Promise<void> {
  const config = resolveTable(key);
  if (!config) return;
  await getPool().query(`DELETE FROM ${config.table} WHERE id = $1`, [id]);
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

/** Upsert a single site_settings key (appearance | seo | maintenance). */
export async function saveSiteSetting(
  key: string,
  value: Record<string, unknown>
): Promise<void> {
  await getPool().query(
    `INSERT INTO site_settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)]
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard helpers                                                   */
/* ------------------------------------------------------------------ */

const PROFILE_FIELDS = [
  "full_name",
  "headline",
  "photo_url",
  "bio",
  "personal_intro",
  "background",
  "hometown",
  "location",
  "email",
  "whatsapp",
  "philosophy",
  "future_ambitions",
] as const;

/** Percentage of the profile's key fields that have been filled in. */
export function profileCompletion(
  profile: Record<string, unknown> | null
): number {
  if (!profile) return 0;
  const filled = PROFILE_FIELDS.filter((key) => {
    const value = profile[key];
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
  }).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}
