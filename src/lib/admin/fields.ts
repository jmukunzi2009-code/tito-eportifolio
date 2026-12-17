/**
 * Admin resource field definitions.
 *
 * Client-safe: contains only labels, types and options — no table names,
 * no database access, no secrets. Shared by the generic admin form renderer
 * and the server-side CRUD routes.
 */
import { PROJECT_CATEGORIES } from "@/lib/types";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "date"
  | "select"
  | "url"
  | "list"
  | "json";

export interface AdminField {
  name: string;
  label: string;
  type: FieldType;
  mediaType?: "image" | "video" | "document" | "image-or-video";
  placeholder?: string;
  help?: string;
  required?: boolean;
  options?: readonly string[] | readonly { value: string; label: string }[];
  rows?: number;
  /** Not rendered as an editable input (e.g. generated slug). */
  readOnly?: boolean;
  /** Only shown when another field equals this value. */
  showWhen?: { field: string; equals: unknown };
}

export interface AdminResource {
  key: string;
  /** Title on the admin page, e.g. "Education". */
  title: string;
  /** Short description under the title. */
  description: string;
  /** Singular noun for buttons/messages. */
  singular: string;
  singleton?: boolean;
  /** Read-only resource (e.g. contact messages). */
  readOnly?: boolean;
  /** Field used as the row headline in list views. */
  primaryField: string;
  secondaryField?: string;
  fields: AdminField[];
}

const STATUS_EDUCATION = ["current", "expected", "completed"];
const STATUS_PROJECT = ["draft", "published", "archived"];
const MEDIA_TYPES = ["image", "video", "document"];
const COLLECTION_TYPES = ["photo", "video", "activity"];
const SKILL_CATEGORIES = ["skill", "language", "interest"];

export const ADMIN_RESOURCES: Record<string, AdminResource> = {
  profile: {
    key: "profile",
    title: "Profile",
    description:
      "Your core identity — name, headline, biography, contact details, values and ambitions.",
    singular: "profile",
    singleton: true,
    primaryField: "full_name",
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "headline", label: "Professional headline", type: "text" },
      { name: "photo_url", label: "Profile photograph URL", type: "url", mediaType: "image" },
      { name: "email", label: "Email", type: "text" },
      { name: "whatsapp", label: "WhatsApp number", type: "text" },
      { name: "location", label: "Location", type: "text" },
      { name: "hometown", label: "Hometown", type: "text" },
      { name: "bio", label: "Short bio", type: "textarea", rows: 4 },
      {
        name: "personal_intro",
        label: "Personal introduction",
        type: "textarea",
        rows: 5,
      },
      {
        name: "background",
        label: "Background",
        type: "textarea",
        rows: 4,
      },
      { name: "values", label: "Values", type: "list" },
      {
        name: "philosophy",
        label: "Personal philosophy",
        type: "textarea",
        rows: 4,
      },
      {
        name: "future_ambitions",
        label: "Future ambitions",
        type: "textarea",
        rows: 4,
      },
      { name: "interests", label: "Interests", type: "list" },
    ],
  },

  hero: {
    key: "hero",
    title: "Hero & Homepage",
    description:
      "The cinematic first impression — headline, supporting text, background media and calls to action.",
    singular: "hero settings",
    singleton: true,
    primaryField: "headline",
    fields: [
      { name: "headline", label: "Main headline", type: "text", required: true },
      {
        name: "supporting_text",
        label: "Supporting text",
        type: "textarea",
        rows: 3,
      },
      { name: "background_image_url", label: "Background photograph URL", type: "url", mediaType: "image" },
      { name: "background_video_url", label: "Background video URL", type: "url", mediaType: "video" },
      { name: "profile_photo_url", label: "Hero portrait URL", type: "url", mediaType: "image" },
      {
        name: "cta_buttons",
        label: "Call-to-action buttons",
        type: "json",
        help: 'JSON array of { "label": "…", "href": "…" }.',
      },
      {
        name: "featured_project_ids",
        label: "Featured project IDs",
        type: "json",
        help: "JSON array of project id numbers.",
      },
      {
        name: "featured_achievement_ids",
        label: "Featured achievement IDs",
        type: "json",
        help: "JSON array of achievement id numbers.",
      },
      {
        name: "highlights",
        label: "Highlights",
        type: "json",
        help: 'JSON array of { "title": "…", "description": "…" }.',
      },
    ],
  },

  education: {
    key: "education",
    title: "Education",
    description: "Schools, qualifications and academic milestones.",
    singular: "education record",
    primaryField: "institution",
    secondaryField: "qualification",
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "qualification", label: "Qualification", type: "text" },
      {
        name: "subject_combination",
        label: "Subject combination",
        type: "text",
      },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: STATUS_EDUCATION,
      },
      { name: "photo_url", label: "School photograph URL", type: "url", mediaType: "image" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  experiences: {
    key: "experiences",
    title: "Leadership & Experience",
    description:
      "Leadership roles, volunteering and extracurricular activities.",
    singular: "experience",
    primaryField: "organization",
    secondaryField: "position",
    fields: [
      { name: "organization", label: "Organization", type: "text", required: true },
      { name: "position", label: "Position", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      { name: "is_current", label: "Current role", type: "checkbox" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      {
        name: "responsibilities",
        label: "Responsibilities",
        type: "list",
        help: "One item per line.",
      },
      {
        name: "achievements",
        label: "Achievements",
        type: "list",
        help: "One item per line.",
      },
      { name: "images", label: "Images", type: "list", mediaType: "image", help: "Paste one URL per line or upload image files." },
      { name: "videos", label: "Videos", type: "list", mediaType: "video", help: "Paste one URL per line or upload video files." },
      { name: "membership_before", label: "Membership before", type: "number" },
      { name: "membership_after", label: "Membership after", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  projects: {
    key: "projects",
    title: "Projects",
    description: "Initiatives across technology, community, media and sport.",
    singular: "project",
    primaryField: "title",
    secondaryField: "category",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "slug",
        label: "Slug",
        type: "text",
        readOnly: true,
        help: "Generated automatically from the title.",
      },
      {
        name: "short_description",
        label: "Short description",
        type: "textarea",
        rows: 2,
      },
      {
        name: "full_description",
        label: "Full description",
        type: "textarea",
        rows: 6,
      },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: PROJECT_CATEGORIES,
      },
      { name: "cover_image_url", label: "Cover image URL", type: "url", mediaType: "image" },
      { name: "objectives", label: "Objectives", type: "list" },
      { name: "activities", label: "Activities", type: "list" },
      { name: "outcomes", label: "Outcomes", type: "list" },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      {
        name: "team_members",
        label: "Team members",
        type: "json",
        help: 'JSON array of { "name": "…", "role": "…" }.',
      },
      {
        name: "external_links",
        label: "External links",
        type: "json",
        help: 'JSON array of { "label": "…", "url": "…" }.',
      },
      {
        name: "documents",
        label: "Documents",
        type: "json",
        help: 'JSON array of { "label": "…", "url": "…" }.',
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: STATUS_PROJECT,
      },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  media: {
    key: "media",
    title: "Media Library",
    description: "Photographs and videos across your activities and projects.",
    singular: "media item",
    primaryField: "caption",
    secondaryField: "category",
    fields: [
      { name: "type", label: "Type", type: "select", options: MEDIA_TYPES, required: true },
      { name: "url", label: "File URL", type: "url", mediaType: "image-or-video", required: true },
      { name: "public_id", label: "Cloudinary public ID", type: "text" },
      { name: "thumbnail_url", label: "Thumbnail URL", type: "url", mediaType: "image" },
      { name: "caption", label: "Caption", type: "text" },
      { name: "description", label: "Description", type: "textarea", rows: 3 },
      { name: "category", label: "Category", type: "text" },
      { name: "collection_id", label: "Collection ID", type: "number" },
      { name: "project_id", label: "Project ID", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  collections: {
    key: "collections",
    title: "Collections",
    description: "Albums and activity stories that group your media.",
    singular: "collection",
    primaryField: "name",
    secondaryField: "type",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: COLLECTION_TYPES },
      { name: "description", label: "Description", type: "textarea", rows: 3 },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  certificates: {
    key: "certificates",
    title: "Certificates",
    description: "Qualifications and certificates with documents and links.",
    singular: "certificate",
    primaryField: "name",
    secondaryField: "issuing_institution",
    fields: [
      { name: "name", label: "Certificate name", type: "text", required: true },
      {
        name: "issuing_institution",
        label: "Issuing institution",
        type: "text",
      },
      { name: "issue_date", label: "Issue date", type: "date" },
      { name: "expiration_date", label: "Expiration date", type: "date" },
      { name: "category", label: "Category", type: "text" },
      { name: "image_url", label: "Preview image URL", type: "url", mediaType: "image" },
      { name: "pdf_url", label: "PDF document URL", type: "url", mediaType: "document" },
      {
        name: "verification_link",
        label: "Verification link",
        type: "url",
      },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      { name: "published", label: "Published", type: "checkbox" },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  achievements: {
    key: "achievements",
    title: "Achievements",
    description: "Awards and recognitions with supporting documents.",
    singular: "achievement",
    primaryField: "title",
    secondaryField: "organization",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "organization", label: "Organization", type: "text" },
      { name: "date", label: "Date", type: "date" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      { name: "photo_url", label: "Photograph URL", type: "url", mediaType: "image" },
      {
        name: "documents",
        label: "Documents",
        type: "json",
        help: 'JSON array of { "label": "…", "url": "…" }.',
      },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  skills: {
    key: "skills",
    title: "Skills & Interests",
    description: "Skills, languages and personal interests.",
    singular: "entry",
    primaryField: "name",
    secondaryField: "category",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: SKILL_CATEGORIES,
      },
      {
        name: "level",
        label: "Level",
        type: "text",
        help: "For languages only, e.g. Advanced or Fluent.",
      },
      { name: "description", label: "Description", type: "textarea", rows: 2 },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },

  messages: {
    key: "messages",
    title: "Messages",
    description: "Enquiries submitted through the public contact form.",
    singular: "message",
    readOnly: true,
    primaryField: "subject",
    secondaryField: "name",
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "email", label: "Email", type: "text" },
      { name: "subject", label: "Subject", type: "text" },
      { name: "message", label: "Message", type: "textarea", rows: 6 },
      { name: "is_read", label: "Read", type: "checkbox" },
    ],
  },

  social: {
    key: "social",
    title: "Social links",
    description:
      "Only add links to accounts that genuinely exist. They appear in the footer and contact page.",
    singular: "social link",
    primaryField: "platform",
    secondaryField: "url",
    fields: [
      { name: "platform", label: "Platform", type: "text", required: true },
      { name: "url", label: "Profile URL", type: "url", required: true },
      { name: "label", label: "Display label", type: "text" },
      { name: "published", label: "Published", type: "checkbox" },
      { name: "sort_order", label: "Sort order", type: "number" },
    ],
  },
};

export function getResource(key: string): AdminResource | null {
  return ADMIN_RESOURCES[key] ?? null;
}
