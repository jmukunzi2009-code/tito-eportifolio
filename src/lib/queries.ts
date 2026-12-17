// Server-only module — import exclusively from Server Components and Route Handlers.
import { query, queryOne } from "@/lib/db";
import { parseJson } from "@/lib/utils";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_MAINTENANCE,
  DEFAULT_SEO,
} from "@/lib/types";
import type {
  Achievement,
  AppearanceSettings,
  AuditLogEntry,
  Certificate,
  Education,
  Experience,
  HeroSettings,
  MaintenanceSettings,
  MediaCollection,
  MediaItem,
  Profile,
  Project,
  SeoSettings,
  SiteSettingsBundle,
  Skill,
  SocialLink,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Normalisers — Postgres returns snake_case rows with JSONB values.    */
/* ------------------------------------------------------------------ */

function normalizeProfile(row: Record<string, unknown>): Profile {
  return {
    ...(row as unknown as Profile),
    values: parseJson<string[]>(row.values, []),
    interests: parseJson<string[]>(row.interests, []),
  };
}

function normalizeHero(row: Record<string, unknown>): HeroSettings {
  return {
    ...(row as unknown as HeroSettings),
    cta_buttons: parseJson(row.cta_buttons, []),
    featured_project_ids: parseJson(row.featured_project_ids, []),
    featured_achievement_ids: parseJson(row.featured_achievement_ids, []),
    highlights: parseJson(row.highlights, []),
  };
}

function normalizeExperience(row: Record<string, unknown>): Experience {
  return {
    ...(row as unknown as Experience),
    responsibilities: parseJson<string[]>(row.responsibilities, []),
    achievements: parseJson<string[]>(row.achievements, []),
    images: parseJson<string[]>(row.images, []),
    videos: parseJson<string[]>(row.videos, []),
  };
}

function normalizeProject(row: Record<string, unknown>): Project {
  return {
    ...(row as unknown as Project),
    objectives: parseJson<string[]>(row.objectives, []),
    activities: parseJson<string[]>(row.activities, []),
    outcomes: parseJson<string[]>(row.outcomes, []),
    team_members: parseJson(row.team_members, []),
    external_links: parseJson(row.external_links, []),
    documents: parseJson(row.documents, []),
  };
}

function normalizeAchievement(row: Record<string, unknown>): Achievement {
  return {
    ...(row as unknown as Achievement),
    documents: parseJson(row.documents, []),
  };
}

/* ------------------------------------------------------------------ */
/* Public reads                                                        */
/* ------------------------------------------------------------------ */

export async function getProfile(): Promise<Profile | null> {
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM profiles WHERE id = 1"
  );
  return row ? normalizeProfile(row) : null;
}

export async function getHero(): Promise<HeroSettings | null> {
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM hero_settings WHERE id = 1"
  );
  return row ? normalizeHero(row) : null;
}

export async function getEducation(): Promise<Education[]> {
  return query<Education>(
    "SELECT * FROM education ORDER BY sort_order ASC, id ASC"
  );
}

export async function getExperiences(): Promise<Experience[]> {
  const rows = await query<Record<string, unknown>>(
    "SELECT * FROM experiences ORDER BY sort_order ASC, id ASC"
  );
  return rows.map(normalizeExperience);
}

export async function getProjects(opts?: {
  status?: string;
  category?: string;
  featured?: boolean;
  limit?: number;
}): Promise<Project[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts?.status) {
    params.push(opts.status);
    clauses.push(`status = $${params.length}`);
  }
  if (opts?.category) {
    params.push(opts.category);
    clauses.push(`category = $${params.length}`);
  }
  if (opts?.featured) {
    clauses.push("featured = TRUE");
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const limit = opts?.limit ? `LIMIT ${Number(opts.limit)}` : "";
  const rows = await query<Record<string, unknown>>(
    `SELECT * FROM projects ${where} ORDER BY sort_order ASC, created_at DESC ${limit}`,
    params
  );
  return rows.map(normalizeProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM projects WHERE slug = $1",
    [slug]
  );
  return row ? normalizeProject(row) : null;
}

export async function getProjectById(id: number): Promise<Project | null> {
  const row = await queryOne<Record<string, unknown>>(
    "SELECT * FROM projects WHERE id = $1",
    [id]
  );
  return row ? normalizeProject(row) : null;
}

export async function getMediaCollections(): Promise<MediaCollection[]> {
  return query<MediaCollection>(
    "SELECT * FROM media_collections ORDER BY sort_order ASC, id ASC"
  );
}

export async function getMedia(opts?: {
  type?: "image" | "video" | "document";
  category?: string;
  featured?: boolean;
  projectId?: number;
}): Promise<MediaItem[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts?.type) {
    params.push(opts.type);
    clauses.push(`type = $${params.length}`);
  }
  if (opts?.category) {
    params.push(opts.category);
    clauses.push(`category = $${params.length}`);
  }
  if (opts?.featured) clauses.push("featured = TRUE");
  if (opts?.projectId !== undefined) {
    params.push(opts.projectId);
    clauses.push(`project_id = $${params.length}`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return query<MediaItem>(
    `SELECT * FROM media ${where} ORDER BY sort_order ASC, created_at DESC`,
    params
  );
}

export async function getCertificates(opts?: {
  publishedOnly?: boolean;
}): Promise<Certificate[]> {
  const where = opts?.publishedOnly ? "WHERE published = TRUE" : "";
  return query<Certificate>(
    `SELECT * FROM certificates ${where} ORDER BY sort_order ASC, issue_date DESC NULLS LAST`
  );
}

export async function getAchievements(): Promise<Achievement[]> {
  const rows = await query<Record<string, unknown>>(
    "SELECT * FROM achievements ORDER BY sort_order ASC, date DESC NULLS LAST"
  );
  return rows.map(normalizeAchievement);
}

export async function getSkills(): Promise<Skill[]> {
  return query<Skill>(
    "SELECT * FROM skills ORDER BY category ASC, sort_order ASC, id ASC"
  );
}

/* ------------------------------------------------------------------ */
/* Admin aggregates                                                    */
/* ------------------------------------------------------------------ */

export async function getDashboardStats() {
  const row = await queryOne<{
    projects: string;
    published: string;
    drafts: string;
    media: string;
    certificates: string;
    achievements: string;
    messages: string;
    unread: string;
  }>(`
    SELECT
      (SELECT COUNT(*) FROM projects)::int AS projects,
      (SELECT COUNT(*) FROM projects WHERE status = 'published')::int AS published,
      (SELECT COUNT(*) FROM projects WHERE status = 'draft')::int AS drafts,
      (SELECT COUNT(*) FROM media)::int AS media,
      (SELECT COUNT(*) FROM certificates)::int AS certificates,
      (SELECT COUNT(*) FROM achievements)::int AS achievements,
      (SELECT COUNT(*) FROM contact_messages)::int AS messages,
      (SELECT COUNT(*) FROM contact_messages WHERE is_read = FALSE)::int AS unread
  `);
  return {
    projects: Number(row?.projects ?? 0),
    published: Number(row?.published ?? 0),
    drafts: Number(row?.drafts ?? 0),
    media: Number(row?.media ?? 0),
    certificates: Number(row?.certificates ?? 0),
    achievements: Number(row?.achievements ?? 0),
    messages: Number(row?.messages ?? 0),
    unread: Number(row?.unread ?? 0),
  };
}

export async function getRecentMessages(limit = 5): Promise<Array<{
  id: number;
  name: string;
  subject: string;
  is_read: boolean;
  created_at: string;
}>> {
  return query(
    `SELECT id, name, subject, is_read, created_at
     FROM contact_messages ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
}

/* ------------------------------------------------------------------ */
/* Site settings, social links & audit log                             */
/* ------------------------------------------------------------------ */

function mergeSettings<T extends object>(stored: unknown, fallback: T): T {
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
    return fallback;
  }
  return { ...fallback, ...(stored as Partial<T>) };
}

export async function getSiteSettings(): Promise<SiteSettingsBundle> {
  const rows = await query<{ key: string; value: unknown }>(
    "SELECT key, value FROM site_settings"
  );
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    appearance: mergeSettings<AppearanceSettings>(
      map.get("appearance"),
      DEFAULT_APPEARANCE
    ),
    seo: mergeSettings<SeoSettings>(map.get("seo"), DEFAULT_SEO),
    maintenance: mergeSettings<MaintenanceSettings>(
      map.get("maintenance"),
      DEFAULT_MAINTENANCE
    ),
  };
}

export async function getSocialLinks(opts?: {
  publishedOnly?: boolean;
}): Promise<SocialLink[]> {
  const where = opts?.publishedOnly ? "WHERE published = TRUE" : "";
  return query<SocialLink>(
    `SELECT * FROM social_links ${where} ORDER BY sort_order ASC, id ASC`
  );
}

export async function getAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  return query<AuditLogEntry>(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1`,
    [Math.min(Math.max(Number(limit) || 50, 1), 200)]
  );
}

