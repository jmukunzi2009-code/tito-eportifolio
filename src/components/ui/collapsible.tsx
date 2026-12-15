"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Expandable detail block. Motion is skipped when the user prefers
 * reduced motion; content is always present in the DOM for accessibility.
 */
export function Collapsible({
  label,
  children,
  defaultOpen = false,
  tone = "light",
  className,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const dark = tone === "dark";

  return (
    <div className={cn("border-t", dark ? "border-white/10" : "border-line", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          "group flex w-full items-center justify-between gap-4 py-5 text-left",
          dark ? "text-white" : "text-ink"
        )}
      >
        <span className="eyebrow">{label}</span>
        <span
          className={cn(
            "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
            dark
              ? "border-white/20 group-hover:border-gold"
              : "border-ink/15 group-hover:border-emerald"
          )}
        >
          <Plus
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              open && "rotate-45",
              dark ? "text-gold" : "text-emerald"
            )}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-6">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
