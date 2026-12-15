"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/lib/types";

const MASONRY_ASPECTS = [
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[4/3]",
  "aspect-[3/4]",
  "aspect-[5/4]",
  "aspect-[4/3]",
];

function useCategories(items: MediaItem[]) {
  return useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [items]);
}

/* ------------------------------------------------------------------ */
/* Photography gallery — editorial masonry + full-screen viewer        */
/* ------------------------------------------------------------------ */

export function PhotoGallery({ items }: { items: MediaItem[] }) {
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const categories = useCategories(items);

  const filtered = useMemo(
    () => (category === "All" ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  const close = useCallback(() => setActive(null), []);
  const step = useCallback(
    (dir: number) =>
      setActive((a) =>
        a === null || filtered.length === 0
          ? null
          : (a + dir + filtered.length) % filtered.length
      ),
    [filtered.length]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, close, step]);

  const current = active !== null ? filtered[active] : null;

  return (
    <div>
      {categories.length ? (
        <div className="flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCategory(c);
                setActive(null);
              }}
              className={cn(
                "rounded-full border px-4 py-2 text-[12px] font-medium transition-all",
                category === c
                  ? "border-gold bg-gold text-ink"
                  : "border-white/20 text-white/60 hover:border-gold/60 hover:text-gold"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-10 columns-2 gap-4 md:columns-3 [&>*]:mb-4">
        {filtered.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(i)}
            className="group block w-full break-inside-avoid text-left"
            aria-label={`Open image${item.caption ? `: ${item.caption}` : ""}`}
          >
            <div className="relative overflow-hidden">
              <Photo
                src={item.url}
                alt={item.caption ?? "Photograph"}
                kind="image"
                className={cn(
                  "w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]",
                  MASONRY_ASPECTS[i % MASONRY_ASPECTS.length]
                )}
                sizes="(max-width: 768px) 50vw, 33vw"
                placeholderLabel="Photograph"
              />
              {item.caption ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="line-clamp-2 text-xs text-white">
                    {item.caption}
                  </p>
                </div>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {current ? (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-ink/97 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
          >
            <div className="flex items-center justify-between px-5 py-4 text-white/70 sm:px-8">
              <span className="eyebrow">
                {active !== null ? `${active + 1} / ${filtered.length}` : ""}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex-1 px-4 pb-4 sm:px-8">
              {current.url ? (
                <div className="relative h-full w-full">
                  <Image
                    src={current.url}
                    alt={current.caption ?? "Photograph"}
                    fill
                    className="object-contain"
                    sizes="95vw"
                  />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="eyebrow text-white/50">
                    Placeholder — photograph awaiting upload
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-5 sm:px-8">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-gold"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <p className="line-clamp-1 flex-1 text-center text-sm text-white/60">
                {current.caption ?? ""}
              </p>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-gold"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Video gallery — cinematic thumbnails + accessible player            */
/* ------------------------------------------------------------------ */

export function VideoGallery({ items }: { items: MediaItem[] }) {
  const [active, setActive] = useState<MediaItem | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="group block text-left"
            aria-label={`Play video${item.caption ? `: ${item.caption}` : ""}`}
          >
            <div className="relative overflow-hidden">
              <Photo
                src={item.thumbnail_url ?? item.url}
                alt={item.caption ?? "Video thumbnail"}
                kind="video"
                className="aspect-video w-full"
                sizes="(max-width: 768px) 100vw, 33vw"
                placeholderLabel="Video thumbnail"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-ink/30 transition-colors group-hover:bg-ink/10">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-ink transition-transform duration-300 group-hover:scale-110">
                  <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />
                </span>
              </span>
            </div>
            <div className="mt-4">
              <p className="font-display text-lg leading-snug text-white transition-colors group-hover:text-gold">
                {item.caption ?? "Untitled video"}
              </p>
              {item.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-white/55">
                  {item.description}
                </p>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/97 p-4 backdrop-blur-sm sm:p-8"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Video player"
            onClick={() => setActive(null)}
          >
            <div
              className="w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between text-white/70">
                <p className="font-display text-lg text-white">
                  {active.caption ?? "Untitled video"}
                </p>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Close player"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <video
                className="aspect-video w-full rounded-[2px] bg-black"
                controls
                autoPlay
                playsInline
                preload="metadata"
                poster={active.thumbnail_url ?? undefined}
              >
                <source src={active.url} />
                Your browser does not support the video tag.
              </video>
              {active.description ? (
                <p className="mt-4 text-sm leading-relaxed text-white/60">
                  {active.description}
                </p>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
