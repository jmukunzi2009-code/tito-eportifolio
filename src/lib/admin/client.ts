"use client";

/**
 * Client-side helpers for talking to the admin API.
 * The CSRF token is read from the double-submit cookie set at login.
 */

export class AdminRequestError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "AdminRequestError";
    this.status = status;
    this.details = details;
  }
}

export function readCsrfToken(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

export async function adminRequest<T = unknown>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const method = options.method ?? "GET";
  const headers = new Headers();

  let payload: BodyInit | undefined;
  if (options.body instanceof FormData) {
    payload = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(options.body);
  }

  if (method !== "GET") {
    headers.set("x-csrf-token", readCsrfToken());
  }

  const response = await fetch(url, {
    method,
    headers,
    body: payload,
    credentials: "same-origin",
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    const message =
      typeof data?.error === "string" ? data.error : "Something went wrong.";
    throw new AdminRequestError(message, response.status, data);
  }

  return data as T;
}
