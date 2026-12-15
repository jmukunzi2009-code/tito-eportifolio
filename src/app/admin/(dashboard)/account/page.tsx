import { getSession } from "@/lib/auth";
import { AccountForm } from "@/components/admin/account-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account" };

export default async function AdminAccountPage() {
  const session = await getSession();
  const admin = {
    name: session?.name ?? "Administrator",
    email: session?.email ?? "",
  };
  return <AccountForm admin={admin} />;
}
