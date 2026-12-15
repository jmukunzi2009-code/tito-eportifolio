import Image from "next/image";
import { Camera, Film } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Renders a real image when a URL exists, otherwise a clearly identified
 * placeholder. No photographs are ever invented — until the administrator
 * uploads real media, visitors see an honest placeholder.
 */
export function Photo({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  kind = "image",
  placeholderLabel = "Awaiting photograph",
  objectPosition,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  kind?: "image" | "video";
  placeholderLabel?: string;
  objectPosition?: string;
}) {
  const isRemote = !!src && /^https?:\/\//.test(src);

  return (
    <div className={cn("relative overflow-hidden bg-bone", className)}>
      {src ? (
        isRemote ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
            style={objectPosition ? { objectPosition } : undefined}
          />
        ) : (
          // Local / static asset paths
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
            style={objectPosition ? { objectPosition } : undefined}
          />
        )
      ) : (
        <Placeholder label={placeholderLabel} kind={kind} />
      )}
    </div>
  );
}

function Placeholder({
  label,
  kind,
}: {
  label: string;
  kind: "image" | "video";
}) {
  const Icon = kind === "video" ? Film : Camera;
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted/70"
      style={{
        backgroundImage:
          "repeating-linear-gradient(135deg, rgba(16,16,16,0.035) 0 1px, transparent 1px 12px)",
        backgroundColor: "var(--color-bone)",
      }}
      aria-hidden="true"
    >
      <Icon className="h-6 w-6 opacity-50" strokeWidth={1.4} />
      <span className="eyebrow text-[10px] text-muted/80">{label}</span>
    </div>
  );
}
