"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

/**
 * Visualises verified membership growth (e.g. ASYV Media House: 75 → 87+).
 * Counts up and grows the bars on first view; respects reduced motion.
 */
export function MembershipCompare({
  before,
  after,
  unit = "members",
}: {
  before: number;
  after: number;
  unit?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  const beforeCount = useMotionValue(reduce ? before : 0);
  const afterCount = useMotionValue(reduce ? after : 0);
  const beforeText = useTransform(beforeCount, (v) => Math.round(v).toString());
  const afterText = useTransform(afterCount, (v) => Math.round(v).toString());

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      beforeCount.set(before);
      afterCount.set(after);
      return;
    }
    const b = animate(beforeCount, before, { duration: 0.9, ease: "easeOut" });
    const a = animate(afterCount, after, {
      duration: 1.2,
      ease: "easeOut",
      delay: 0.15,
    });
    return () => {
      b.stop();
      a.stop();
    };
  }, [inView, reduce, before, after, beforeCount, afterCount]);

  const beforePct = Math.max(6, Math.round((before / after) * 100));

  return (
    <div
      ref={ref}
      className="border border-line bg-paper p-6 sm:p-8"
      aria-label={`Membership grew from ${before} to ${after} ${unit}`}
    >
      <p className="eyebrow text-emerald">Growth in membership</p>

      <div className="mt-6 flex items-end gap-6">
        <div>
          <motion.span className="font-display text-4xl leading-none text-muted sm:text-5xl">
            {beforeText}
          </motion.span>
          <p className="eyebrow mt-2 text-muted/70">Before</p>
        </div>
        <span className="mb-4 h-px w-8 bg-line" />
        <div>
          <span className="font-display text-5xl leading-none text-emerald sm:text-6xl">
            <motion.span>{afterText}</motion.span>
            <span className="text-gold">+</span>
          </span>
          <p className="eyebrow mt-2 text-emerald/80">After</p>
        </div>
        <span className="mb-3 ml-auto text-xs text-muted">{unit}</span>
      </div>

      <div className="mt-8 space-y-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-bone">
          <motion.div
            className="h-full rounded-full bg-[#cfcfc9]"
            initial={reduce ? false : { width: 0 }}
            whileInView={{ width: `${beforePct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-bone">
          <motion.div
            className="h-full rounded-full bg-emerald"
            initial={reduce ? false : { width: 0 }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
