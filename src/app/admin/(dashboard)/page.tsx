import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  FolderKanban,
  Images,
  Inbox,
  Mail,
  Plus,
  Sparkles,
  User,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import {
  getDashboardStats,
  getProfile,
  getRecentMessages,
} from "@/lib/queries";
import { profileCompletion } from "@/lib/admin/server";
import { formatFullDate } from "@/lib/utils";
import { AdminCard, AdminSectionTitle } from "@/components/admin/ui";
import { ContentChart } from "@/components/admin/content-chart";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

const QUICK_ACTIONS = [
  { label: "Add a project", href: "/admin/projects", icon: FolderKanban },
  { label: "Upload media", href: "/admin/media", icon: Images },
  { label: "Add a certificate", href: "/admin/certificates", icon: BadgeCheck },
  { label: "Edit profile", href: "/admin/profile", icon: User },
];

export default async function AdminDashboardPage() {
  const [session, stats, profile, recent] = await Promise.all([
    getSession(),
    getDashboardStats(),
    getProfile(),
    getRecentMessages(5),
  ]);

  const completion = profileCompletion(
    profile as unknown as Record<string, unknown> | null
  );

  const cards = [
    { label: "Projects", value: stats.projects, href: "/admin/projects", icon: FolderKanban },
    { label: "Published", value: stats.published, href: "/admin/projects", icon: ArrowUpRight },
    { label: "Media files", value: stats.media, href: "/admin/media", icon: Images },
    { label: "Certificates", value: stats.certificates, href: "/admin/certificates", icon: BadgeCheck },
    { label: "Achievements", value: stats.achievements, href: "/admin/achievements", icon: Award },
    {
      label: "Messages",
      value: stats.messages,
      href: "/admin/messages",
      icon: Inbox,
      badge: stats.unread > 0 ? `${stats.unread} unread` : undefined,
    },
  ];

  const chartData = [
    { label: "Projects", value: stats.projects },
    { label: "Published", value: stats.published },
    { label: "Media", value: stats.media },
    { label: "Certs", value: stats.certificates },
    { label: "Awards", value: stats.achievements },
  ];

  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow text-emerald">Dashboard</span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
            Welcome back, {session?.name?.split(" ")[0] ?? "Tito"}.
          </h1>
          <p className="mt-2 text-sm text-muted">{today}</p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-medium text-ink transition-colors hover:border-ink/50"
        >
          <ArrowUpRight className="h-4 w-4" />
          View public site
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-line bg-paper p-5 shadow-soft transition-colors hover:border-emerald/40"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-emerald" />
                {card.badge ? (
                  <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-medium text-[#8A6A2F]">
                    {card.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted">{card.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart */}
        <AdminCard className="lg:col-span-2">
          <AdminSectionTitle
            title="Content overview"
            description="Live counts from your database."
          />
          <div className="p-4 sm:p-6">
            <ContentChart data={chartData} />
          </div>
        </AdminCard>

        {/* Profile completion */}
        <AdminCard>
          <AdminSectionTitle title="Profile completion" />
          <div className="p-6">
            <div className="flex items-end justify-between">
              <p className="font-display text-4xl font-bold tracking-tight text-ink">
                {completion}%
              </p>
              <span className="text-xs text-muted">
                {stats.projects} project{stats.projects === 1 ? "" : "s"} ·{" "}
                {stats.media} media
              </span>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-bone">
              <div
                className="h-full rounded-full bg-emerald transition-all"
                style={{ width: `${Math.max(completion, 3)}%` }}
              />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Keep your profile, hero and biography up to date so the public site
              always reflects your latest achievements.
            </p>
            <Link
              href="/admin/profile"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald hover:text-emerald-deep"
            >
              <Sparkles className="h-4 w-4" />
              Complete your profile
            </Link>
          </div>
        </AdminCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent messages */}
        <AdminCard className="lg:col-span-2">
          <AdminSectionTitle
            title="Recent messages"
            description="Enquiries from the public contact form."
            action={
              <Link
                href="/admin/messages"
                className="text-sm font-medium text-emerald hover:text-emerald-deep"
              >
                Open inbox
              </Link>
            }
          />
          {recent.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted">
              No messages yet.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((message) => (
                <li key={message.id} className="flex items-center gap-4 px-6 py-4">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      message.is_read ? "bg-line" : "bg-emerald"
                    }`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {message.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {message.name} · {formatFullDate(message.created_at)}
                    </p>
                  </div>
                  {!message.is_read ? (
                    <span className="rounded-full bg-emerald/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald">
                      New
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        {/* Quick actions */}
        <AdminCard>
          <AdminSectionTitle title="Quick actions" />
          <div className="grid gap-3 p-6">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm text-ink transition-colors hover:border-emerald/40 hover:bg-bone/60"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                    <Icon className="h-4 w-4" />
                  </span>
                  {action.label}
                  <Plus className="ml-auto h-4 w-4 text-muted" />
                </Link>
              );
            })}
          </div>
        </AdminCard>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted">
        <Mail className="h-3.5 w-3.5" />
        Contact notifications are delivered to the site email through Resend SMTP.
      </p>
    </div>
  );
}
