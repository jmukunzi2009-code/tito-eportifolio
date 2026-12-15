import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  FileJson,
  FileText,
  GraduationCap,
  Briefcase,
  Award,
  ListChecks,
} from "lucide-react";
import {
  getAchievements,
  getEducation,
  getExperiences,
  getProfile,
  getSkills,
} from "@/lib/queries";
import { AdminCard, AdminSectionTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "CV Generator" };

export default async function AdminCvPage() {
  const [profile, education, experiences, skills, achievements] =
    await Promise.all([
      getProfile(),
      getEducation(),
      getExperiences(),
      getSkills(),
      getAchievements(),
    ]);

  const summary = [
    { label: "Education records", value: education.length, icon: GraduationCap },
    { label: "Leadership & activities", value: experiences.length, icon: Briefcase },
    {
      label: "Skills & languages",
      value: skills.filter((s) => s.category !== "interest").length,
      icon: ListChecks,
    },
    { label: "Awards", value: achievements.length, icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow text-emerald">Tools</span>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
          CV Generator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Your résumé is generated on demand from the records stored in the
          database — edit your profile, education, experience or awards and the
          next download reflects the change automatically.
        </p>
      </div>

      <AdminCard>
        <AdminSectionTitle
          title="Current résumé content"
          description={`Compiled for ${profile?.full_name ?? "MUGISHA Tito"}.`}
          action={
            <div className="flex items-center gap-2">
              <Link
                href="/cv"
                target="_blank"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-medium text-ink transition-colors hover:border-ink/40"
              >
                <ArrowUpRight className="h-4 w-4" />
                Preview
              </Link>
              <a
                href="/api/cv/pdf"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-deep"
              >
                <Download className="h-4 w-4" />
                Generate PDF
              </a>
            </div>
          }
        />
        <div className="grid grid-cols-2 gap-4 p-6 lg:grid-cols-4">
          {summary.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-line p-5">
                <Icon className="h-4 w-4 text-emerald" />
                <p className="mt-3 font-display text-2xl font-bold text-ink">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-muted">{item.label}</p>
              </div>
            );
          })}
        </div>
      </AdminCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard>
          <AdminSectionTitle
            title="Machine-readable CV"
            description="The same content as structured JSON."
          />
          <div className="p-6">
            <a
              href="/api/cv"
              target="_blank"
              className="inline-flex items-center gap-2 text-sm font-medium text-emerald hover:text-emerald-deep"
            >
              <FileJson className="h-4 w-4" />
              Open /api/cv
            </a>
          </div>
        </AdminCard>

        <AdminCard>
          <AdminSectionTitle
            title="Résumé introduction"
            description="The professional profile paragraph on the CV comes from your profile."
          />
          <div className="p-6">
            <p className="text-sm leading-relaxed text-ink/75">
              {profile?.personal_intro ??
                profile?.bio ??
                "Add a personal introduction in Profile to populate this section."}
            </p>
            <Link
              href="/admin/profile"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald hover:text-emerald-deep"
            >
              <FileText className="h-4 w-4" />
              Edit in Profile
            </Link>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
