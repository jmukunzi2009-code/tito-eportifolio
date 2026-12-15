import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format an ISO date (or Date) as e.g. "October 2024". */
export function formatMonthYear(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** Format a full date as e.g. "12 March 2025". */
export function formatFullDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Human readable period, e.g. "October 2024 – October 2025" or "… – Present". */
export function formatPeriod(
  start: string | Date | null | undefined,
  end: string | Date | null | undefined,
  isCurrent = false
): string {
  const from = formatMonthYear(start);
  const to = isCurrent || !end ? "Present" : formatMonthYear(end);
  if (!from && to === "Present") return "Present";
  if (!from) return to;
  return `${from} — ${to}`;
}

/** Build a URL-safe slug from a title. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Safely parse a JSONB column that may already be an object/array. */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

/** Normalise a Rwandan local number to international wa.me format. */
export function toWhatsApp(number: string | null | undefined): string | null {
  if (!number) return null;
  const digits = number.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("250")) return `https://wa.me/${digits}`;
  if (digits.startsWith("0")) return `https://wa.me/250${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

/** Basic e-mail validation for form boundaries. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
