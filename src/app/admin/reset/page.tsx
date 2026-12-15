import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { ResetForm } from "@/components/admin/password-reset";

export const dynamic = "force-dynamic";
export const metadata = { title: "Choose a new password" };

export default async function AdminResetPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-bone px-6 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the site
        </Link>
        <h1 className="mt-10 font-display text-3xl font-bold tracking-tight text-ink">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your reset link is valid for 30 minutes and can only be used once.
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
            <ResetForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
