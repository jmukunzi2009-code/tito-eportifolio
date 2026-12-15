import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Skills & Interests" };

export default async function AdminSkillsPage() {
  const items = await initialItemsFor("skills");
  return <ResourceManager resource={ADMIN_RESOURCES.skills} initialItems={items} />;
}
