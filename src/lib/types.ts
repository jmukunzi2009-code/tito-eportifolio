/**
 * Shared domain types mirroring the PostgreSQL schema (snake_case columns).
 * JSONB columns are typed as their resolved shape.
 */

export interface CtaButton {
  label: string;
  href: string;
}

export interface Highlight {
  title: string;
  description: string;
}

export interface ExternalLink {
  label: string;
  url: string;
}

export interface DocumentRef {
  label: string;
  url: string;
}

export interface TeamMember {
  name: string;
  role?: string;
}

export interface Profile {
  id: number;
  full_name: string;
  headline: string | null;
  photo_url: string | null;
  bio: string | null;
  personal_intro: string | null;
  background: string | null;
  hometown: string | null;
  location: string | null;
  email: string | null;
  whatsapp: string | null;
  values: string[];
  philosophy: string | null;
  future_ambitions: string | null;
  interests: string[];
}

export interface HeroSettings {
  id: number;
  headline: string;
  supporting_text: string | null;
  background_image_url: string | null;
  background_video_url: string | null;
  profile_photo_url: string | null;
  cta_buttons: CtaButton[];
  featured_project_ids: number[];
  featured_achievement_ids: number[];
  highlights: Highlight[];
}

export interface Education {
  id: number;
  institution: string;
  location: string | null;
  qualification: string | null;
  subject_combination: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  photo_url: string | null;
  status: string;
  sort_order: number;
}

export interface Experience {
  id: number;
  organization: string;
  position: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  images: string[];
  videos: string[];
  featured: boolean;
  membership_before: number | null;
  membership_after: number | null;
  sort_order: number;
}

export type ProjectStatus = "draft" | "published" | "archived";

export interface Project {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  full_description: string | null;
  category: string;
  cover_image_url: string | null;
  objectives: string[];
  activities: string[];
  outcomes: string[];
  start_date: string | null;
  end_date: string | null;
  team_members: TeamMember[];
  external_links: ExternalLink[];
  documents: DocumentRef[];
  status: ProjectStatus;
  featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface MediaCollection {
  id: number;
  name: string;
  description: string | null;
  type: string;
  sort_order: number;
}

export interface MediaItem {
  id: number;
  type: "image" | "video" | "document";
  url: string;
  public_id: string | null;
  thumbnail_url: string | null;
  caption: string | null;
  description: string | null;
  category: string | null;
  collection_id: number | null;
  project_id: number | null;
  featured: boolean;
  sort_order: number;
  created_at?: string;
}

export interface Certificate {
  id: number;
  name: string;
  issuing_institution: string | null;
  issue_date: string | null;
  expiration_date: string | null;
  description: string | null;
  image_url: string | null;
  pdf_url: string | null;
  verification_link: string | null;
  category: string | null;
  published: boolean;
  sort_order: number;
}

export interface Achievement {
  id: number;
  title: string;
  category: string | null;
  organization: string | null;
  date: string | null;
  description: string | null;
  photo_url: string | null;
  documents: DocumentRef[];
  sort_order: number;
}

export type SkillCategory = "skill" | "language" | "interest";

export interface Skill {
  id: number;
  name: string;
  category: SkillCategory;
  level: string | null;
  description: string | null;
  sort_order: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  label: string | null;
  published: boolean;
  sort_order: number;
}

/** Website appearance — controlled customisation that cannot break the design system. */
export interface AppearanceSettings {
  logo_text: string;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  accent_color: string;
  heading_font: "display" | "editorial";
  footer_tagline: string;
  footer_quote: string;
  footer_note: string;
}

export interface SeoSettings {
  default_title: string;
  title_template: string;
  meta_description: string;
  social_description: string;
  og_image_url: string | null;
  canonical_base_url: string;
  indexable: boolean;
}

export interface MaintenanceSettings {
  enabled: boolean;
  message: string;
}

export interface SiteSettingsBundle {
  appearance: AppearanceSettings;
  seo: SeoSettings;
  maintenance: MaintenanceSettings;
}

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "login"
  | "login_failed"
  | "password_change"
  | "reset";

export interface AuditLogEntry {
  id: number;
  admin_id: number | null;
  admin_email: string | null;
  action: AuditAction | string;
  entity: string;
  entity_id: number | null;
  detail: string | null;
  created_at: string;
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  logo_text: "MUGISHA TITO",
  logo_url: null,
  favicon_url: null,
  primary_color: "#176B50",
  accent_color: "#C5A46D",
  heading_font: "display",
  footer_tagline:
    "Driven by purpose, defined by action — a student, leader, athlete and creative enthusiast from Rwanda.",
  footer_quote:
    "Every experience is a step forward. Every opportunity is a chance to make an impact.",
  footer_note: "Designed & built as a personal ePortfolio platform.",
};

export const DEFAULT_SEO: SeoSettings = {
  default_title: "Mugisha Tito — Student · Leader · Athlete · Creative",
  title_template: "%s · Mugisha Tito",
  meta_description:
    "The personal ePortfolio of Mugisha Tito — a young Rwandan student, leader, athlete and creative enthusiast committed to growth, teamwork and community impact.",
  social_description:
    "A young Rwandan student, leader and creative enthusiast committed to growth, teamwork, community impact and meaningful opportunities.",
  og_image_url: null,
  canonical_base_url: "",
  indexable: true,
};

export const DEFAULT_MAINTENANCE: MaintenanceSettings = {
  enabled: false,
  message: "This site is briefly under maintenance. Please check back soon.",
};


export const PROJECT_CATEGORIES = [
  "Technology and Innovation",
  "Community Development",
  "Leadership Initiatives",
  "Media and Creativity",
  "Environmental Activities",
  "Sports and Team Initiatives",
  "Personal Projects",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
