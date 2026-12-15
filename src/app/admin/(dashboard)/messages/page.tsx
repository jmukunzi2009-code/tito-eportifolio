import { MessagesInbox, type Message } from "@/components/admin/messages-inbox";
import { listRows } from "@/lib/admin/server";

export const metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  const items = (await listRows("messages")) as unknown as Message[];
  return <MessagesInbox initialMessages={items} />;
}
