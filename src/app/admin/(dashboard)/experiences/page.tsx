import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Leadership & Experience" };

export default async function AdminExperiencesPage() {
  const items = await initialItemsFor("experiences");
  return (
    <ResourceManager resource={ADMIN_RESOURCES.experiences} initialItems={items} />
  );
}
