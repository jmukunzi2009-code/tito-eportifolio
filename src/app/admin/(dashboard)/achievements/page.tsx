import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Achievements" };

export default async function AdminAchievementsPage() {
  const items = await initialItemsFor("achievements");
  return (
    <ResourceManager resource={ADMIN_RESOURCES.achievements} initialItems={items} />
  );
}
