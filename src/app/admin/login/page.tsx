import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign-in" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Editorial panel */}
      <div className="relative hidden flex-col justify-between bg-emerald-deep p-12 lg:flex">
        <div className="absolute inset-0 opacity-70 [background:radial-gradient(120%_90%_at_20%_10%,rgba(197,164,109,0.18),transparent_60%)]" />
        <div className="relative">
          <span className="eyebrow text-gold">Administration</span>
          <p className="mt-4 font-display text-2xl font-semibold tracking-tight text-white">
            MUGISHA TITO
          </p>
        </div>
        <div className="relative max-w-md">
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-white">
            Manage every part of the portfolio.
          </h1>
          <p className="mt-5 text-pretty leading-relaxed text-white/65">
            Update your profile, publish projects, upload media and certificates —
            without ever touching the source code.
          </p>
        </div>
        <div className="relative flex items-center gap-2 text-sm text-white/55">
          <ShieldCheck className="h-4 w-4 text-gold" />
          Secured with password hashing, session cookies and rate limiting.
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-bone px-6 py-16">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to the site
          </Link>

          <h2 className="mt-10 font-display text-3xl font-bold tracking-tight text-ink">
            Sign in
          </h2>
          <p className="mt-2 text-sm text-muted">
            Enter your administrator credentials to continue.
          </p>

          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
