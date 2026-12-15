import { getSiteSettings } from "@/lib/queries";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Website settings" };

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <SettingsForm initial={settings} />;
}
