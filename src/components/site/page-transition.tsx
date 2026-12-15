"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Opacity-only page transition. Deliberately avoids transforms/filters so
 * that `position: fixed` overlays inside pages (lightboxes, modals) keep
 * working while and after the transition runs.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
