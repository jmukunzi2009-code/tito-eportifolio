import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Social links" };

export default async function AdminSocialPage() {
  const items = await initialItemsFor("social");
  return <ResourceManager resource={ADMIN_RESOURCES.social} initialItems={items} />;
}
