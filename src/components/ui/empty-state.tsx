import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

export function EmptyState({
  title,
  description,
  className,
  tone = "dark",
}: {
  title: string;
  description?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  const isLight = tone === "light";
  return (
    <Reveal
      className={cn(
        "flex flex-col items-start gap-3 border border-dashed p-8 sm:p-12",
        isLight ? "border-white/20 bg-white/[0.03]" : "border-ink/15 bg-bone/50",
        className
      )}
    >
      <span
        className={cn(
          "eyebrow",
          isLight ? "text-gold" : "text-emerald"
        )}
      >
        Coming soon
      </span>
      <p
        className={cn(
          "font-display text-xl",
          isLight ? "text-white" : "text-ink"
        )}
      >
        {title}
      </p>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-sm leading-relaxed",
            isLight ? "text-white/55" : "text-muted"
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
