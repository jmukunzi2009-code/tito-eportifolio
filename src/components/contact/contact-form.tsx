"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";

const initial = { name: "", email: "", subject: "", message: "", website: "" };

export function ContactForm() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState<string>("");

  const update =
    (key: keyof typeof form) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        warning?: string;
      };

      if (!res.ok) {
        setStatus("error");
        setFeedback(
          data.error ?? "Something went wrong. Please try again."
        );
        return;
      }

      setStatus("success");
      setFeedback(
        data.warning ?? "Thank you — your message has been sent."
      );
      setForm(initial);
    } catch {
      setStatus("error");
      setFeedback("Network error. Please check your connection and try again.");
    }
  }

  const inputClass =
    "h-12 w-full rounded-[2px] border border-line bg-paper px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-emerald";

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {/* Honeypot (visually hidden, ignored by users) */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={update("website")}
          />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="eyebrow text-muted">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={form.name}
            onChange={update("name")}
            placeholder="Full name"
            className={cn(inputClass, "mt-3")}
          />
        </div>
        <div>
          <label htmlFor="email" className="eyebrow text-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            placeholder="you@example.com"
            className={cn(inputClass, "mt-3")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="eyebrow text-muted">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          value={form.subject}
          onChange={update("subject")}
          placeholder="What is this about?"
          className={cn(inputClass, "mt-3")}
        />
      </div>

      <div>
        <label htmlFor="message" className="eyebrow text-muted">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          value={form.message}
          onChange={update("message")}
          placeholder="Write your message…"
          className="mt-3 w-full rounded-[2px] border border-line bg-paper px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-muted focus:border-emerald"
        />
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald px-7 text-sm font-medium text-white transition-colors hover:bg-emerald-deep disabled:pointer-events-none disabled:opacity-60"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send message
            </>
          )}
        </button>

        <p aria-live="polite" className="text-xs text-muted">
          Your message is stored securely and delivered by email.
        </p>
      </div>

      {status === "success" || status === "error" ? (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 border p-4 text-sm",
            status === "success"
              ? "border-emerald/30 bg-emerald/5 text-emerald-deep"
              : "border-[#c0392b]/30 bg-[#c0392b]/5 text-[#8f2b20]"
          )}
        >
          {status === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {feedback}
        </div>
      ) : null}
    </form>
  );
}
