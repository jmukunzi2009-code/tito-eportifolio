import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  tone?: "light" | "dark" | "emerald" | "gold";
  className?: string;
}) {
  const tones = {
    light: "border-ink/12 bg-white/70 text-ink/70",
    dark: "border-white/15 bg-white/5 text-white/70",
    emerald: "border-emerald/25 bg-emerald/8 text-emerald",
    gold: "border-gold/40 bg-gold/10 text-[#8a6c39]",
  } as const;

  return (
    <span
      className={cn(
        "eyebrow inline-flex items-center rounded-full border px-3 py-1.5",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
