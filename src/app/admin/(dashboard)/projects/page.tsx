import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Projects" };

export default async function AdminProjectsPage() {
  const items = await initialItemsFor("projects");
  return <ResourceManager resource={ADMIN_RESOURCES.projects} initialItems={items} />;
}
