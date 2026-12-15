"use client";

import { Film } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Photo } from "@/components/ui/photo";
import { Container } from "@/components/ui/container";

/**
 * Immersive wide section. Uses a muted, looping background video when one is
 * available (never autoplays sound) and falls back to a still image or an
 * abstract gradient. Respects prefers-reduced-motion.
 */
export function CinematicBand({
  videoUrl,
  imageUrl,
  eyebrow = "Featured film",
  title,
  description,
}: {
  videoUrl: string | null;
  imageUrl: string | null;
  eyebrow?: string;
  title: string;
  description: string;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate flex min-h-[60vh] items-center overflow-hidden bg-ink-soft text-white lg:min-h-[70vh]">
      <div className="absolute inset-0 -z-10">
        {videoUrl && !reduce ? (
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={imageUrl ?? undefined}
            aria-hidden="true"
          >
            <source src={videoUrl} />
          </video>
        ) : imageUrl ? (
          <Photo
            src={imageUrl}
            alt=""
            kind="video"
            className="h-full w-full"
            sizes="100vw"
            placeholderLabel="Cinematic still"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full"
            style={{
              backgroundImage:
                "radial-gradient(90% 70% at 70% 20%, rgba(23,107,80,0.35) 0%, rgba(16,16,16,0) 60%), radial-gradient(70% 60% at 15% 90%, rgba(197,164,109,0.18) 0%, rgba(16,16,16,0) 60%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-ink/65" />
      </div>

      <Container className="relative py-24">
        <motion.div
          className="max-w-3xl"
          initial={reduce ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow flex items-center gap-3 text-gold">
            <Film className="h-4 w-4" />
            {eyebrow}
          </p>
          <h2 className="mt-6 text-balance font-display text-3xl leading-[1.08] sm:text-4xl lg:text-[3rem]">
            {title}
          </h2>
          <p className="mt-6 max-w-xl text-pretty leading-relaxed text-white/65">
            {description}
          </p>
        </motion.div>
      </Container>
    </section>
  );
}
