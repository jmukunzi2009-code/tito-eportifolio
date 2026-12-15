import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";

/**
 * Consistent editorial header for interior pages.
 * Keeps every page feeling intentionally designed without repetition.
 */
export function PageIntro({
  eyebrow,
  title,
  description,
  tone = "light",
  meta = [],
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: "light" | "dark";
  meta?: string[];
  children?: React.ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "relative overflow-hidden pt-32 pb-16 lg:pt-44 lg:pb-20",
        dark ? "bg-ink text-white" : "bg-paper"
      )}
    >
      {dark ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "radial-gradient(80% 60% at 85% 0%, rgba(197,164,109,0.16) 0%, rgba(16,16,16,0) 60%)",
          }}
        />
      ) : null}

      <Container className="relative">
        <div className="grid items-end gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <p
                className={cn(
                  "eyebrow flex items-center gap-3",
                  dark ? "text-gold" : "text-emerald"
                )}
              >
                <span
                  className={cn(
                    "h-px w-8",
                    dark ? "bg-gold/60" : "bg-emerald/50"
                  )}
                />
                {eyebrow}
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1
                className={cn(
                  "mt-6 text-balance font-display text-4xl leading-[1.02] font-bold tracking-[-0.02em] sm:text-5xl lg:text-[4rem]",
                  dark ? "text-white" : "text-ink"
                )}
              >
                {title}
              </h1>
            </Reveal>

            {description ? (
              <Reveal delay={0.16}>
                <p
                  className={cn(
                    "mt-6 max-w-2xl text-pretty text-base leading-relaxed sm:text-lg",
                    dark ? "text-white/65" : "text-muted"
                  )}
                >
                  {description}
                </p>
              </Reveal>
            ) : null}

            {meta.length ? (
              <Reveal delay={0.2} className="mt-9 flex flex-wrap gap-x-8 gap-y-3">
                {meta.map((item) => (
                  <span
                    key={item}
                    className={cn(
                      "eyebrow",
                      dark ? "text-white/45" : "text-muted"
                    )}
                  >
                    {item}
                  </span>
                ))}
              </Reveal>
            ) : null}
          </div>

          {children ? <div className="lg:pb-2">{children}</div> : null}
        </div>
      </Container>
    </section>
  );
}
