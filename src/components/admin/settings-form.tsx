"use client";

import { useState } from "react";
import { Loader2, Palette, Search, Wrench } from "lucide-react";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminSectionTitle,
  MediaUploadField,
} from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import type {
  AppearanceSettings,
  MaintenanceSettings,
  SeoSettings,
  SiteSettingsBundle,
} from "@/lib/types";

type TabId = "appearance" | "seo" | "maintenance";

const TABS: { id: TabId; label: string; icon: typeof Palette }[] = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "seo", label: "SEO", icon: Search },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
];

const inputBase =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-emerald focus:ring-2 focus:ring-emerald/15";

function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
      {children}
      {help ? <span className="mt-1 block text-xs text-muted">{help}</span> : null}
    </label>
  );
}

export function SettingsForm({ initial }: { initial: SiteSettingsBundle }) {
  const [tab, setTab] = useState<TabId>("appearance");
  const [appearance, setAppearance] = useState<AppearanceSettings>(initial.appearance);
  const [seo, setSeo] = useState<SeoSettings>(initial.seo);
  const [maintenance, setMaintenance] = useState<MaintenanceSettings>(initial.maintenance);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "success"; text: string } | null>(
    null
  );

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const data = await adminRequest<{ settings: SiteSettingsBundle }>(
        "/api/admin/settings",
        { method: "PUT", body: { appearance, seo, maintenance } }
      );
      if (data.settings) {
        setAppearance(data.settings.appearance);
        setSeo(data.settings.seo);
        setMaintenance(data.settings.maintenance);
      }
      setNotice({ tone: "success", text: "Website settings saved." });
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof AdminRequestError ? error.message : "Could not save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {notice ? <AdminAlert tone={notice.tone}>{notice.text}</AdminAlert> : null}

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
                tab === item.id
                  ? "bg-emerald text-white"
                  : "border border-ink/15 bg-paper text-ink hover:border-ink/40"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <AdminCard>
        {tab === "appearance" ? (
          <>
            <AdminSectionTitle
              title="Appearance"
              description="Controlled branding. Colours are validated as hex values and fonts are limited to the design system, so changes cannot break the layout."
              action={
                <AdminButton onClick={save} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save changes
                </AdminButton>
              }
            />
            <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
              <Field label="Wordmark text" help="Shown in the navigation and footer.">
                <input
                  className={inputBase}
                  value={appearance.logo_text}
                  onChange={(e) => setAppearance({ ...appearance, logo_text: e.target.value })}
                />
              </Field>
              <div>
                <Field label="Logo image URL" help="Optional — replaces the text wordmark when set.">
                  <input
                    className={inputBase}
                    value={appearance.logo_url ?? ""}
                    onChange={(e) => setAppearance({ ...appearance, logo_url: e.target.value })}
                    placeholder="https://…"
                  />
                </Field>
                <MediaUploadField
                  value={appearance.logo_url ?? ""}
                  onChange={(logo_url) => setAppearance({ ...appearance, logo_url })}
                  mediaType="image"
                />
              </div>
              <div>
                <Field label="Favicon URL" help="Square PNG or SVG, ideally 512×512.">
                  <input
                    className={inputBase}
                    value={appearance.favicon_url ?? ""}
                    onChange={(e) => setAppearance({ ...appearance, favicon_url: e.target.value })}
                    placeholder="https://…"
                  />
                </Field>
                <MediaUploadField
                  value={appearance.favicon_url ?? ""}
                  onChange={(favicon_url) =>
                    setAppearance({ ...appearance, favicon_url })
                  }
                  mediaType="image"
                />
              </div>
              <Field label="Heading font">
                <select
                  className={cn(inputBase, "appearance-none")}
                  value={appearance.heading_font}
                  onChange={(e) =>
                    setAppearance({
                      ...appearance,
                      heading_font: e.target.value === "editorial" ? "editorial" : "display",
                    })
                  }
                >
                  <option value="display">Display (Space Grotesk)</option>
                  <option value="editorial">Editorial (Playfair Display)</option>
                </select>
              </Field>
              <div className="flex items-end gap-4">
                <Field label="Primary colour">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={appearance.primary_color}
                      onChange={(e) =>
                        setAppearance({ ...appearance, primary_color: e.target.value })
                      }
                      className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-paper"
                    />
                    <input
                      className={inputBase}
                      value={appearance.primary_color}
                      onChange={(e) =>
                        setAppearance({ ...appearance, primary_color: e.target.value })
                      }
                    />
                  </div>
                </Field>
              </div>
              <div className="flex items-end gap-4">
                <Field label="Accent (gold) colour">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={appearance.accent_color}
                      onChange={(e) =>
                        setAppearance({ ...appearance, accent_color: e.target.value })
                      }
                      className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-paper"
                    />
                    <input
                      className={inputBase}
                      value={appearance.accent_color}
                      onChange={(e) =>
                        setAppearance({ ...appearance, accent_color: e.target.value })
                      }
                    />
                  </div>
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Footer tagline">
                  <textarea
                    rows={2}
                    className={inputBase}
                    value={appearance.footer_tagline}
                    onChange={(e) =>
                      setAppearance({ ...appearance, footer_tagline: e.target.value })
                    }
                  />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Footer closing statement">
                  <textarea
                    rows={2}
                    className={inputBase}
                    value={appearance.footer_quote}
                    onChange={(e) =>
                      setAppearance({ ...appearance, footer_quote: e.target.value })
                    }
                  />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Footer note">
                  <input
                    className={inputBase}
                    value={appearance.footer_note}
                    onChange={(e) =>
                      setAppearance({ ...appearance, footer_note: e.target.value })
                    }
                  />
                </Field>
              </div>
            </div>
          </>
        ) : null}

        {tab === "seo" ? (
          <>
            <AdminSectionTitle
              title="Search & sharing"
              description="Default metadata used across the site. Individual pages keep their own titles."
              action={
                <AdminButton onClick={save} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save changes
                </AdminButton>
              }
            />
            <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
              <Field label="Site title" help="Used as the default page title.">
                <input
                  className={inputBase}
                  value={seo.default_title}
                  onChange={(e) => setSeo({ ...seo, default_title: e.target.value })}
                />
              </Field>
              <Field label="Title template" help="Use %s for the page name, e.g. “%s · Mugisha Tito”.">
                <input
                  className={inputBase}
                  value={seo.title_template}
                  onChange={(e) => setSeo({ ...seo, title_template: e.target.value })}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label="Meta description" help="Aim for 120–160 characters.">
                  <textarea
                    rows={3}
                    className={inputBase}
                    value={seo.meta_description}
                    onChange={(e) => setSeo({ ...seo, meta_description: e.target.value })}
                  />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Social sharing description">
                  <textarea
                    rows={3}
                    className={inputBase}
                    value={seo.social_description}
                    onChange={(e) => setSeo({ ...seo, social_description: e.target.value })}
                  />
                </Field>
              </div>
              <div>
                <Field label="Open Graph image URL" help="Recommended 1200×630.">
                  <input
                    className={inputBase}
                    value={seo.og_image_url ?? ""}
                    onChange={(e) => setSeo({ ...seo, og_image_url: e.target.value })}
                    placeholder="https://…"
                  />
                </Field>
                <MediaUploadField
                  value={seo.og_image_url ?? ""}
                  onChange={(og_image_url) => setSeo({ ...seo, og_image_url })}
                  mediaType="image"
                />
              </div>
              <Field label="Canonical base URL" help="e.g. https://mugishatito.com">
                <input
                  className={inputBase}
                  value={seo.canonical_base_url}
                  onChange={(e) => setSeo({ ...seo, canonical_base_url: e.target.value })}
                  placeholder="https://…"
                />
              </Field>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={seo.indexable}
                  onChange={(e) => setSeo({ ...seo, indexable: e.target.checked })}
                  className="h-4 w-4 accent-[#176B50]"
                />
                <span className="text-sm text-ink">
                  Allow search engines to index this site
                </span>
              </label>
            </div>
          </>
        ) : null}

        {tab === "maintenance" ? (
          <>
            <AdminSectionTitle
              title="Maintenance mode"
              description="When enabled, visitors see a friendly notice while you make changes. The administrator dashboard stays accessible."
              action={
                <AdminButton onClick={save} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save changes
                </AdminButton>
              }
            />
            <div className="space-y-5 p-6">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={maintenance.enabled}
                  onChange={(e) => setMaintenance({ ...maintenance, enabled: e.target.checked })}
                  className="h-4 w-4 accent-[#176B50]"
                />
                <span className="text-sm text-ink">Enable maintenance mode</span>
              </label>
              <Field label="Visitor notice">
                <textarea
                  rows={3}
                  className={inputBase}
                  value={maintenance.message}
                  onChange={(e) => setMaintenance({ ...maintenance, message: e.target.value })}
                />
              </Field>
            </div>
          </>
        ) : null}
      </AdminCard>
    </div>
  );
}
