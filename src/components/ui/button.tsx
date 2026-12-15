import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "emerald" | "ink" | "outline" | "ghost" | "gold" | "paper";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  emerald:
    "bg-emerald text-white hover:bg-emerald-deep shadow-[0_10px_30px_-12px_rgba(23,107,80,0.7)] hover:shadow-[0_16px_40px_-14px_rgba(12,53,41,0.75)]",
  ink: "bg-ink text-white hover:bg-ink-soft",
  paper: "bg-white text-ink hover:bg-bone",
  outline:
    "border border-ink/15 text-ink hover:border-ink/60 hover:bg-ink hover:text-white",
  ghost: "text-ink hover:text-emerald",
  gold: "bg-gold text-ink hover:bg-[#b99358]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px] rounded-full",
  md: "h-11 px-6 text-sm rounded-full",
  lg: "h-14 px-8 text-[15px] rounded-full",
};

export interface ButtonProps {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  href?: string;
  external?: boolean;
  download?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
}

export function Button({
  children,
  variant = "emerald",
  size = "md",
  className,
  href,
  external,
  download,
  type = "button",
  disabled,
  onClick,
  ...rest
}: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (href && (external || download)) {
    return (
      <a
        href={href}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        download={download}
        {...rest}
      >
        {children}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}
