"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChefHat, Download, MousePointer2 } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Container } from "@/components/ui/container";
import type { CtaButton } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HomeHero({
  name,
  headline,
  supporting,
  videoUrl,
  imageUrl,
  photoUrl,
  ctas,
}: {
  name: string;
  headline: string;
  supporting: string;
  videoUrl: string | null;
  imageUrl: string | null;
  photoUrl: string | null;
  ctas: CtaButton[];
}) {
  const reduce = useReducedMotion();

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative isolate flex min-h-dvh flex-col justify-end overflow-hidden bg-ink pt-28 pb-14 lg:pb-20">
      {/* ---------- Background layer ---------- */}
      <div className="absolute inset-0 -z-10">
        {videoUrl && !reduce ? (
          <video
            className="h-full w-full object-cover opacity-70"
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
            className="h-full w-full"
            sizes="100vw"
            priority
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "radial-gradient(120% 80% at 78% 18%, rgba(23,107,80,0.5) 0%, rgba(16,16,16,0) 55%), radial-gradient(90% 70% at 12% 92%, rgba(197,164,109,0.22) 0%, rgba(16,16,16,0) 60%)",
            }}
          />
        )}
        <div className="hero-vignette absolute inset-0" />
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.28) 0 1px, transparent 1px 4px)",
            maskImage: "linear-gradient(to bottom, transparent, black)",
          }}
        />
      </div>

      <Container className="relative">
        <div className="grid items-end gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          {/* ---------- Editorial text ---------- */}
          <div>
            <motion.p
              {...fade(0.05)}
              className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2 text-white/60"
            >
              <span className="h-px w-10 bg-gold/70" />
              Kirehe · Rwanda
              <span className="hidden text-white/30 sm:inline">/</span>
              <span className="hidden sm:inline">
                Student · Leader · Athlete · Creative
              </span>
            </motion.p>

            <motion.h1
              {...fade(0.12)}
              className="mt-6 font-display text-[15vw] leading-[0.86] font-bold tracking-[-0.03em] text-white sm:text-[13vw] lg:text-[8.5rem] xl:text-[10rem]"
            >
              {name.split(" ")[0]?.toUpperCase() ?? "MUGISHA"}
              <br />
              <span className="text-white/95">
                {name.split(" ").slice(1).join(" ").toUpperCase() || "TITO"}
              </span>
            </motion.h1>

            <motion.p
              {...fade(0.18)}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-black/20 px-4 py-2 text-xs font-medium text-white/85 sm:text-sm"
            >
              <ChefHat className="h-4 w-4 text-gold" />
              Culinary studies at ASYV · Theory & practical learning
            </motion.p>

            <motion.p
              {...fade(0.22)}
              className="mt-8 max-w-2xl font-editorial text-2xl italic leading-snug text-gold sm:text-3xl lg:text-[2.35rem]"
            >
              {headline}
            </motion.p>

            <motion.p
              {...fade(0.3)}
              className="mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-white/65 sm:text-base"
            >
              {supporting}
            </motion.p>

            <motion.div {...fade(0.4)} className="mt-10 flex flex-wrap gap-3">
              {(ctas.length
                ? ctas
                : [
                    { label: "Explore My Journey", href: "/journey" },
                    { label: "Discover My Work", href: "/projects" },
                    { label: "Download My CV", href: "/cv" },
                  ]
              ).map((cta, i) => (
                <Link
                  key={cta.href + cta.label}
                  href={cta.href}
                  className={cn(
                    "group inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-medium transition-all duration-300",
                    i === 0
                      ? "bg-emerald text-white hover:bg-emerald-deep"
                      : i === 1
                        ? "border border-white/25 text-white hover:bg-white hover:text-ink"
                        : "bg-gold text-ink hover:bg-[#b99358]"
                  )}
                >
                  {i === 2 ? <Download className="h-4 w-4" /> : null}
                  {cta.label}
                  {i !== 2 ? (
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  ) : null}
                </Link>
              ))}
            </motion.div>
          </div>

          {/* ---------- Portrait ---------- */}
          <motion.div
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0, y: 40 },
                  animate: { opacity: 1, y: 0 },
                  transition: {
                    duration: 1,
                    delay: 0.25,
                    ease: [0.22, 1, 0.36, 1] as const,
                  },
                })}
            className="relative mx-auto w-full max-w-xs lg:mx-0 lg:max-w-none"
          >
            <div className="relative">
              <Photo
                src={photoUrl}
                alt={`Portrait of ${name}`}
                className="aspect-[3/4] w-full rounded-[2px] shadow-lift"
                sizes="(max-width: 1024px) 60vw, 30vw"
                priority
                placeholderLabel="Portrait placeholder"
              />
              <div className="absolute -bottom-4 -left-4 hidden h-24 w-24 border-l border-b border-gold/60 lg:block" />
              <div className="absolute -top-4 -right-4 hidden h-24 w-24 border-t border-r border-gold/60 lg:block" />
            </div>
          </motion.div>
        </div>

        {/* ---------- Scroll cue ---------- */}
        <motion.div
          {...fade(0.6)}
          className="mt-14 flex items-center gap-3 text-white/45 lg:mt-20"
        >
          <MousePointer2 className="h-4 w-4" />
          <span className="eyebrow text-[10px]">Scroll to explore</span>
          <span className="relative h-px flex-1 max-w-[9rem] overflow-hidden bg-white/15">
            {!reduce ? (
              <motion.span
                className="absolute inset-y-0 left-0 w-1/3 bg-gold"
                animate={{ x: ["-100%", "300%"] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              />
            ) : null}
          </span>
        </motion.div>
      </Container>
    </section>
  );
}
