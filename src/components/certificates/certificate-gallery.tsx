"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, ExternalLink, FileText, Search, X } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { cn, formatFullDate } from "@/lib/utils";
import type { Certificate } from "@/lib/types";

export function CertificateGallery({ items }: { items: Certificate[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<Certificate | null>(null);
  const reduce = useReducedMotion();

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      const matchCat = category === "All" || c.category === category;
      const haystack = [c.name, c.issuing_institution, c.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchCat && (!q || haystack.includes(q));
    });
  }, [items, query, category]);

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-y border-line py-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search certificates"
            aria-label="Search certificates"
            className="h-11 w-full rounded-full border border-line bg-bone pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-emerald"
          />
        </div>

        {categories.length ? (
          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-4 py-2 text-[12px] font-medium transition-all",
                  category === c
                    ? "border-emerald bg-emerald text-white"
                    : "border-line text-ink/65 hover:border-emerald/50 hover:text-emerald"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <p className="mt-6 text-xs text-muted">
        {filtered.length} {filtered.length === 1 ? "certificate" : "certificates"}
      </p>

      {/* Grid */}
      {filtered.length ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cert) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => setActive(cert)}
              className="group block text-left"
            >
              <Photo
                src={cert.image_url}
                alt={cert.name}
                className="aspect-[4/3] w-full rounded-[2px] transition-transform duration-700 group-hover:scale-[1.02]"
                sizes="(max-width: 768px) 100vw, 33vw"
                placeholderLabel="Certificate preview"
              />
              <div className="mt-5">
                {cert.category ? (
                  <Badge tone="light">{cert.category}</Badge>
                ) : null}
                <h3 className="mt-3 font-display text-lg leading-snug text-ink transition-colors group-hover:text-emerald">
                  {cert.name}
                </h3>
                {cert.issuing_institution ? (
                  <p className="mt-1 text-sm text-muted">
                    {cert.issuing_institution}
                  </p>
                ) : null}
                <p className="mt-2 text-xs text-muted">
                  {cert.issue_date
                    ? `Issued ${formatFullDate(cert.issue_date)}`
                    : "Issue date to be confirmed"}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-12 border border-dashed border-line bg-bone/50 p-12 text-center">
          <p className="font-display text-xl text-ink">No certificates found</p>
          <p className="mt-2 text-sm text-muted">
            Try a different search term or category.
          </p>
        </div>
      )}

      {/* Viewer */}
      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-ink/97 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Certificate viewer"
            onClick={() => setActive(null)}
          >
            <div className="flex items-center justify-between px-5 py-4 text-white/70 sm:px-8">
              <p className="eyebrow">Certificate</p>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative flex-1 px-4 pb-4 sm:px-8"
              onClick={(e) => e.stopPropagation()}
            >
              {active.image_url ? (
                <div className="relative h-full w-full">
                  <Image
                    src={active.image_url}
                    alt={active.name}
                    fill
                    className="object-contain"
                    sizes="95vw"
                  />
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-white/60">
                  <FileText className="h-10 w-10 text-gold/70" />
                  <p className="max-w-md text-center text-sm">
                    No preview image has been uploaded. Open or download the
                    document below where available.
                  </p>
                </div>
              )}
            </div>

            <div
              className="border-t border-white/10 px-5 py-6 sm:px-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <h3 className="font-display text-2xl text-white">
                    {active.name}
                  </h3>
                  <p className="mt-2 text-sm text-white/55">
                    {[active.issuing_institution, active.issue_date
                      ? formatFullDate(active.issue_date)
                      : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {active.description ? (
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60">
                      {active.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-3">
                  {active.pdf_url ? (
                    <a
                      href={active.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-ink transition-colors hover:bg-gold"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                  ) : null}
                  {active.verification_link ? (
                    <a
                      href={active.verification_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Verify
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
