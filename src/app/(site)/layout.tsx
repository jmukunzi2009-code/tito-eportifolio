import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { getSiteSettings, getSocialLinks } from "@/lib/queries";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_MAINTENANCE,
  type AppearanceSettings,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const FONT_STACKS: Record<AppearanceSettings["heading_font"], string> = {
  display:
    "var(--font-space-grotesk), var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  editorial: 'var(--font-playfair), ui-serif, Georgia, "Times New Roman", serif',
};

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings().catch(() => null);
  const appearance = settings?.appearance ?? DEFAULT_APPEARANCE;
  const maintenance = settings?.maintenance ?? DEFAULT_MAINTENANCE;

  if (maintenance.enabled) {
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center bg-ink px-6 text-center text-white"
        style={
          {
            "--color-emerald": appearance.primary_color,
            "--color-gold": appearance.accent_color,
          } as React.CSSProperties
        }
      >
        <p className="font-display text-lg font-bold tracking-[0.18em]">
          {appearance.logo_text}
        </p>
        <h1 className="mt-8 max-w-2xl text-balance font-display text-3xl leading-tight sm:text-4xl">
          We&rsquo;ll be right back.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60">
          {maintenance.message}
        </p>
        <p className="mt-10 text-xs uppercase tracking-[0.24em] text-gold">
          Mugisha Tito
        </p>
      </div>
    );
  }

  const social = await getSocialLinks({ publishedOnly: true }).catch(() => []);

  return (
    <div
      className="flex min-h-dvh flex-col bg-paper"
      style={
        {
          "--color-emerald": appearance.primary_color,
          "--color-gold": appearance.accent_color,
          "--font-display": FONT_STACKS[appearance.heading_font],
        } as React.CSSProperties
      }
    >
      <SiteNav logoText={appearance.logo_text} logoUrl={appearance.logo_url} />
      <main className="flex-1">{children}</main>
      <SiteFooter
        logoText={appearance.logo_text}
        tagline={appearance.footer_tagline}
        quote={appearance.footer_quote}
        note={appearance.footer_note}
        social={social}
      />
    </div>
  );
}
