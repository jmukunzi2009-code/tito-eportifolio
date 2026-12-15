"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, ArrowUpRight, Download, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/components/site/nav-links";

export function SiteNav({
  logoText = "MUGISHA TITO",
  logoUrl = null,
}: {
  logoText?: string;
  logoUrl?: string | null;
} = {}) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [wordmarkFirst, ...wordmarkRest] = logoText.trim().split(/\s+/);
  const wordmarkRemainder = wordmarkRest.join(" ");

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-theme");
    const preferredDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextTheme = saved === "dark" || saved === "light"
      ? saved
      : preferredDark
        ? "dark"
        : "light";
    setTheme(nextTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
  };

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          transparent
            ? "bg-transparent"
            : "border-b border-line/80 bg-paper/85 backdrop-blur-xl"
        )}
      >
        <nav className="container-x flex h-16 items-center justify-between gap-6 lg:h-20">
          <Link
            href="/"
            className={cn(
              "font-display text-[15px] font-bold tracking-[0.18em] transition-colors lg:text-base",
              transparent ? "text-white" : "text-ink"
            )}
            aria-label={`${logoText} — home`}
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={logoText} className="h-8 w-auto" />
            ) : (
              <>
                {wordmarkFirst}
                {wordmarkRemainder ? (
                  <span className={transparent ? "text-gold" : "text-emerald"}>
                    {" "}
                    {wordmarkRemainder}
                  </span>
                ) : null}
              </>
            )}
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3 py-2 text-[13px] font-medium tracking-wide transition-colors xl:px-4",
                      transparent
                        ? "text-white/75 hover:text-white"
                        : "text-ink/65 hover:text-ink",
                      active && (transparent ? "text-white" : "text-ink")
                    )}
                  >
                    {link.label}
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        className={cn(
                          "absolute inset-x-3 -bottom-0.5 h-px",
                          transparent ? "bg-gold" : "bg-emerald"
                        )}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all",
                transparent
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-ink/15 text-ink hover:border-emerald/40 hover:text-emerald"
              )}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <Link
              href="/cv"
              className={cn(
                "hidden h-10 items-center gap-2 rounded-full px-5 text-[13px] font-medium transition-all sm:inline-flex",
                transparent
                  ? "bg-white/95 text-ink hover:bg-white"
                  : "bg-ink text-white hover:bg-emerald"
              )}
            >
              <Download className="h-3.5 w-3.5" />
              Download CV
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden",
                transparent
                  ? "border-white/25 text-white"
                  : "border-ink/15 text-ink"
              )}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-40 bg-ink text-white lg:hidden"
            initial={reduce ? false : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container-x flex h-full flex-col justify-center gap-1 pb-16">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduce ? 0 : 0.12 + i * 0.05,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline justify-between border-b border-white/10 py-4"
                  >
                    <span className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-white/30 transition-colors group-hover:text-gold" />
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 0.5 }}
                className="mt-8"
              >
                <Link
                  href="/cv"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-sm font-medium text-ink"
                >
                  <Download className="h-4 w-4" />
                  Download My CV
                </Link>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
