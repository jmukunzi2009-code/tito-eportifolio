"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  Briefcase,
  CircleUserRound,
  ExternalLink,
  FileText,
  FolderKanban,
  FolderOpen,
  GraduationCap,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  Share2,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Identity",
    items: [
      { label: "Profile", href: "/admin/profile", icon: User },
      { label: "Hero & Homepage", href: "/admin/hero", icon: Sparkles },
    ],
  },
  {
    title: "Journey",
    items: [
      { label: "Education", href: "/admin/education", icon: GraduationCap },
      { label: "Leadership & Experience", href: "/admin/experiences", icon: Briefcase },
    ],
  },
  {
    title: "Work",
    items: [
      { label: "Projects", href: "/admin/projects", icon: FolderKanban },
      { label: "Media Library", href: "/admin/media", icon: Images },
      { label: "Collections", href: "/admin/collections", icon: FolderOpen },
    ],
  },
  {
    title: "Recognition",
    items: [
      { label: "Achievements", href: "/admin/achievements", icon: Award },
      { label: "Certificates", href: "/admin/certificates", icon: BadgeCheck },
      { label: "Skills & Interests", href: "/admin/skills", icon: ListChecks },
    ],
  },
  {
    title: "Communication",
    items: [
      { label: "Messages", href: "/admin/messages", icon: Inbox },
      { label: "CV Generator", href: "/admin/cv", icon: FileText },
    ],
  },
  {
    title: "Site",
    items: [
      { label: "Appearance & SEO", href: "/admin/settings", icon: Settings },
      { label: "Social links", href: "/admin/social", icon: Share2 },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Activity log", href: "/admin/activity", icon: History },
      { label: "Account", href: "/admin/account", icon: CircleUserRound },
    ],
  },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
  };

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-6">
        <Link href="/admin" className="block" onClick={() => setOpen(false)}>
          <span className="eyebrow text-gold">Admin</span>
          <span className="mt-2 block font-display text-lg font-semibold tracking-tight text-white">
            MUGISHA TITO
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-6">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-white/10 text-white"
                          : "text-white/65 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-gold" : "text-white/45"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 text-white/45" />
          View public site
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 text-white/45" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-bone">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-emerald-deep lg:block">
        {nav}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open ? (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 bg-emerald-deep lg:hidden"
              initial={reduceMotion ? { opacity: 0 } : { x: -288 }}
              animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { x: -288 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {nav}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-bone/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-ink lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-muted lg:block">
            Content management for your ePortfolio
          </p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-ink">{admin.name}</p>
              <p className="text-xs text-muted">{admin.email}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald text-sm font-semibold text-white">
              {admin.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
          {children}
        </main>
      </div>

      {/* Close button for mobile drawer */}
      {open ? (
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
          className="fixed right-4 top-4 z-[60] inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      ) : null}
    </div>
  );
}
