import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Education" };

export default async function AdminEducationPage() {
  const items = await initialItemsFor("education");
  return <ResourceManager resource={ADMIN_RESOURCES.education} initialItems={items} />;
}
