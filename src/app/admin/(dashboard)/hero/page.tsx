import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Hero & Homepage" };

export default async function AdminHeroPage() {
  const items = await initialItemsFor("hero");
  return <ResourceManager resource={ADMIN_RESOURCES.hero} initialItems={items} />;
}
