import {
  Activity,
  KeyRound,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { getAuditLogs } from "@/lib/queries";
import { AdminCard, AdminSectionTitle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity log" };

const ACTION_META: Record<
  string,
  { label: string; icon: typeof Activity; tone: string }
> = {
  create: { label: "Created", icon: Plus, tone: "text-emerald" },
  update: { label: "Updated", icon: Pencil, tone: "text-emerald" },
  delete: { label: "Deleted", icon: Trash2, tone: "text-[#8C2F22]" },
  login: { label: "Signed in", icon: LogIn, tone: "text-emerald" },
  login_failed: { label: "Failed sign-in", icon: ShieldAlert, tone: "text-[#8C2F22]" },
  password_change: { label: "Password changed", icon: KeyRound, tone: "text-[#8A6A2F]" },
  reset: { label: "Password reset", icon: RefreshCw, tone: "text-[#8A6A2F]" },
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminActivityPage() {
  const logs = await getAuditLogs(100);

  return (
    <AdminCard>
      <AdminSectionTitle
        title="Activity log"
        description="A record of recent administrative actions. Newest first."
      />

      {logs.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm text-muted">
            No activity recorded yet. Actions you take in the dashboard will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {logs.map((entry) => {
            const meta =
              ACTION_META[entry.action] ?? {
                label: entry.action,
                icon: Activity,
                tone: "text-muted",
              };
            const Icon = meta.icon;
            return (
              <li key={entry.id} className="flex items-start gap-4 px-6 py-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-bone">
                  <Icon className={cn("h-4 w-4", meta.tone)} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    <span className="font-medium">{meta.label}</span>
                    <span className="text-muted"> · {entry.entity}</span>
                    {entry.entity_id ? (
                      <span className="text-muted"> #{entry.entity_id}</span>
                    ) : null}
                  </p>
                  {entry.detail ? (
                    <p className="mt-0.5 text-sm text-muted">{entry.detail}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted">
                    {entry.admin_email ?? "system"}
                  </p>
                </div>
                <time
                  className="shrink-0 whitespace-nowrap text-xs text-muted"
                  dateTime={entry.created_at}
                >
                  {formatDate(entry.created_at)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </AdminCard>
  );
}
