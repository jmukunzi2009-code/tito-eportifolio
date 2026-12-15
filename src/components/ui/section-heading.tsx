import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  align = "left",
  className,
  headingLevel: Heading = "h2",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  headingLevel?: "h1" | "h2" | "h3";
}) {
  const isLight = tone === "light";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {eyebrow ? (
        <div
          className={cn(
            "eyebrow flex items-center gap-3",
            isLight ? "text-gold" : "text-emerald"
          )}
        >
          <span
            className={cn(
              "h-px w-8",
              isLight ? "bg-gold/60" : "bg-emerald/50"
            )}
          />
          {eyebrow}
        </div>
      ) : null}
      <Heading
        className={cn(
          "text-balance font-display text-3xl leading-[1.05] sm:text-4xl lg:text-[3.25rem]",
          isLight ? "text-white" : "text-ink"
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "max-w-2xl text-pretty text-base leading-relaxed sm:text-[17px]",
            isLight ? "text-white/65" : "text-muted",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
