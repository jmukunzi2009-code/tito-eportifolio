"use client";

import { useState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import { AdminAlert, AdminButton, AdminCard, AdminSectionTitle } from "@/components/admin/ui";

const inputBase =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-emerald focus:ring-2 focus:ring-emerald/15";

const MIN_LENGTH = 10;

export function AccountForm({
  admin,
}: {
  admin: { name: string; email: string };
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "success"; text: string } | null>(
    null
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);

    if (newPassword.length < MIN_LENGTH) {
      setNotice({
        tone: "error",
        text: `Your new password must be at least ${MIN_LENGTH} characters.`,
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ tone: "error", text: "The new password and confirmation do not match." });
      return;
    }

    setSaving(true);
    try {
      await adminRequest("/api/admin/account/password", {
        method: "POST",
        body: { currentPassword, newPassword, confirmPassword },
      });
      setNotice({ tone: "success", text: "Your password has been updated." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof AdminRequestError ? error.message : "Could not update password.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {notice ? <AdminAlert tone={notice.tone}>{notice.text}</AdminAlert> : null}

      <AdminCard>
        <AdminSectionTitle
          title="Account"
          description="Your administrator identity."
        />
        <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">Name</dt>
            <dd className="mt-1 text-sm font-medium text-ink">{admin.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">Email</dt>
            <dd className="mt-1 text-sm font-medium text-ink">{admin.email}</dd>
          </div>
        </dl>
      </AdminCard>

      <AdminCard>
        <AdminSectionTitle
          title="Change password"
          description="Choose a strong password of at least 10 characters. Other sessions are signed out automatically."
        />
        <form onSubmit={submit} className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium text-ink">
              Current password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputBase}
              placeholder="••••••••"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-ink">
              New password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputBase}
              placeholder="At least 10 characters"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-ink">
              Confirm new password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputBase}
              placeholder="Repeat the new password"
            />
          </label>
          <div className="flex items-center gap-3 md:col-span-2">
            <AdminButton type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              Update password
            </AdminButton>
            <span className="inline-flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
              Passwords are hashed with bcrypt.
            </span>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}
