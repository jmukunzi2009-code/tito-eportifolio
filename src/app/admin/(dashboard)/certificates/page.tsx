import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import { initialItemsFor } from "@/lib/admin/server";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Certificates" };

export default async function AdminCertificatesPage() {
  const items = await initialItemsFor("certificates");
  return (
    <ResourceManager resource={ADMIN_RESOURCES.certificates} initialItems={items} />
  );
}
