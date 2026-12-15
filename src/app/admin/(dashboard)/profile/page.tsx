import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Profile" };

export default async function AdminProfilePage() {
  const items = await initialItemsFor("profile");
  return <ResourceManager resource={ADMIN_RESOURCES.profile} initialItems={items} />;
}
