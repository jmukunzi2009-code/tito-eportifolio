import Link from "next/link";
import {
  AtSign,
  Briefcase,
  Camera,
  Code2,
  Globe,
  Link2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Share2,
  Video,
} from "lucide-react";
import { getProfile } from "@/lib/queries";
import { toWhatsApp } from "@/lib/utils";
import { NAV_LINKS } from "@/components/site/nav-links";
import { Container } from "@/components/ui/container";
import type { SocialLink } from "@/lib/types";

const SOCIAL_ICONS: Record<string, typeof Link2> = {
  instagram: Camera,
  facebook: Share2,
  youtube: Video,
  twitter: AtSign,
  x: AtSign,
  linkedin: Briefcase,
  github: Code2,
  website: Globe,
};

export async function SiteFooter({
  logoText = "MUGISHA TITO",
  tagline = "Driven by purpose, defined by action — a student, leader, athlete and creative enthusiast from Rwanda.",
  quote = "Every experience is a step forward. Every opportunity is a chance to make an impact.",
  note = "Designed & built as a personal ePortfolio platform.",
  social = [],
}: {
  logoText?: string;
  tagline?: string;
  quote?: string;
  note?: string;
  social?: SocialLink[];
}) {
  const profile = await getProfile().catch(() => null);
  const email = profile?.email ?? "mugishatito44@gmail.com";
  const whatsapp = profile?.whatsapp ?? "+250 796 063 62";
  const location = profile?.location ?? "Kirehe District, Rwanda";
  const waHref = toWhatsApp(whatsapp);

  const [wordmarkFirst, ...wordmarkRest] = logoText.trim().split(/\s+/);
  const wordmarkRemainder = wordmarkRest.join(" ");

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-ink text-white">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-lg font-bold tracking-[0.18em]">
              {wordmarkFirst}
              {wordmarkRemainder ? (
                <>
                  {" "}
                  <span className="text-gold">{wordmarkRemainder}</span>
                </>
              ) : null}
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
              {tagline}
            </p>
            {quote ? (
              <p className="mt-8 font-editorial text-xl italic text-gold/90">
                &ldquo;{quote}&rdquo;
              </p>
            ) : null}

            {social.length ? (
              <ul className="mt-8 flex flex-wrap items-center gap-3">
                {social.map((link) => {
                  const Icon =
                    SOCIAL_ICONS[link.platform.trim().toLowerCase()] ?? Link2;
                  return (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label ?? link.platform}
                        title={link.label ?? link.platform}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-gold hover:text-gold"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <div>
            <p className="eyebrow text-white/40">Explore</p>
            <ul className="mt-5 grid grid-cols-2 gap-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/cv"
                  className="text-sm text-white/70 transition-colors hover:text-gold"
                >
                  CV
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-white/40">Get in touch</p>
            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-start gap-3 text-white/70 transition-colors hover:text-gold"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                  <span className="break-all">{email}</span>
                </a>
              </li>
              {waHref ? (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 text-white/70 transition-colors hover:text-gold"
                  >
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                    <span>{whatsapp}</span>
                  </a>
                </li>
              ) : null}
              <li className="flex items-start gap-3 text-white/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                <span>{location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Mugisha Tito. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>{note}</p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-gold"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin sign in
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
