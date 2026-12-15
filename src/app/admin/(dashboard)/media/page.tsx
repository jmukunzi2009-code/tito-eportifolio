import { MediaManager, type MediaRow } from "@/components/admin/media-manager";
import { listRows } from "@/lib/admin/server";

export const metadata = { title: "Media Library" };

export default async function AdminMediaPage() {
  const items = (await listRows("media")) as unknown as MediaRow[];
  return <MediaManager initialItems={items} />;
}
