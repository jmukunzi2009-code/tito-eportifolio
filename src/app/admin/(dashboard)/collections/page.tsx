import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Collections" };

export default async function AdminCollectionsPage() {
  const items = await initialItemsFor("collections");
  return (
    <ResourceManager resource={ADMIN_RESOURCES.collections} initialItems={items} />
  );
}
