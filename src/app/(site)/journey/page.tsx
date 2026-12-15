import Link from "next/link";
import {
  ArrowRight,
  ChefHat,
  GraduationCap,
  Music2,
  Palette,
  Target,
} from "lucide-react";
import { getEducation, getProfile } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatPeriod } from "@/lib/utils";
import { ADDITIONAL_STUDIES, CULINARY_TRAINING } from "@/lib/career-highlights";

export const dynamic = "force-dynamic";
export const metadata = { title: "Education & Journey" };

function statusLabel(status: string) {
  if (status === "current") return "In progress";
  if (status === "expected") return "Expected";
  return "Completed";
}

export default async function JourneyPage() {
  const [education, profile] = await Promise.all([getEducation(), getProfile()]);
  const primary = education[0] ?? null;

  return (
    <>
      <PageIntro
        eyebrow="Education & journey"
        title={
          <>
            Learning with intent,
            <br className="hidden sm:block" /> growing with purpose.
          </>
        }
        description="A record of my academic path — where I study, what I focus on and where I am heading next."
        meta={[
          primary?.qualification ?? "Advanced Level (A-Level)",
          primary?.subject_combination
            ? `Combination: ${primary.subject_combination}`
            : "",
          "Expected graduation: July 2027",
        ].filter(Boolean)}
      />

      {/* ---------------- At a glance ---------------- */}
      {primary ? (
        <section className="bg-paper pb-4 lg:pb-8">
          <Container>
            <Reveal className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Institution", value: primary.institution },
                { label: "Level", value: primary.qualification ?? "—" },
                {
                  label: "Combination",
                  value: primary.subject_combination ?? "—",
                },
                { label: "Status", value: statusLabel(primary.status) },
              ].map((item) => (
                <div key={item.label} className="bg-paper p-7">
                  <p className="eyebrow text-muted">{item.label}</p>
                  <p className="mt-3 font-display text-lg leading-snug text-ink">
                    {item.value}
                  </p>
                </div>
              ))}
            </Reveal>
          </Container>
        </section>
      ) : null}

      {/* ---------------- Timeline ---------------- */}
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Academic timeline"
            title="The path so far."
            description="Milestones from my education, kept up to date as my journey continues."
            className="max-w-2xl"
          />

          {education.length ? (
            <div className="relative mt-16">
              <span
                aria-hidden="true"
                className="absolute left-[11px] top-2 bottom-6 w-px bg-line"
              />
              <RevealGroup className="space-y-16" stagger={0.12}>
                {education.map((item) => {
                  const period = formatPeriod(
                    item.start_date,
                    item.end_date,
                    item.status === "current"
                  );
                  return (
                    <RevealItem key={item.id} className="relative pl-10">
                      <span className="absolute left-0 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-emerald/30 bg-bone">
                        <span className="h-2 w-2 rounded-full bg-emerald" />
                      </span>

                      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            {period ? (
                              <p className="eyebrow text-emerald">{period}</p>
                            ) : null}
                            <Badge tone="light">
                              {statusLabel(item.status)}
                            </Badge>
                          </div>

                          <h3 className="mt-4 font-display text-2xl leading-snug text-ink sm:text-3xl">
                            {item.institution}
                          </h3>

                          <p className="mt-3 text-sm text-muted">
                            {[item.qualification, item.location]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>

                          {item.subject_combination ? (
                            <p className="mt-5 inline-flex items-center gap-3 border border-line bg-paper px-4 py-2.5 text-sm">
                              <GraduationCap className="h-4 w-4 text-emerald" />
                              Subject combination:{" "}
                              <span className="font-medium text-ink">
                                {item.subject_combination}
                              </span>
                            </p>
                          ) : null}

                          {item.description ? (
                            <p className="mt-6 text-pretty leading-relaxed text-ink/75">
                              {item.description}
                            </p>
                          ) : null}
                        </div>

                        <Photo
                          src={item.photo_url}
                          alt={`${item.institution} photograph`}
                          className="aspect-[4/3] w-full rounded-[2px]"
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          placeholderLabel="School photograph"
                        />
                      </div>
                    </RevealItem>
                  );
                })}
              </RevealGroup>
            </div>
          ) : (
            <div className="mt-12">
              <EmptyState
                title="Education records are being added"
                description="Education entries added from the dashboard will appear here as a timeline."
              />
            </div>
          )}
        </Container>
      </section>

      {/* ---------------- Culinary and creative learning ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Culinary & creative learning"
            title="Skills built through practice, study and music."
            description="Alongside my school studies, I am developing practical culinary knowledge and continuing creative pursuits."
            className="max-w-3xl"
          />

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <article className="relative overflow-hidden rounded-2xl border border-emerald/20 bg-emerald-deep p-7 text-white shadow-soft lg:col-span-1">
              <ChefHat className="h-6 w-6 text-gold" />
              <p className="eyebrow mt-6 text-gold">Current · Hospitality</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">
                {CULINARY_TRAINING.title}
              </h3>
              <p className="mt-2 text-sm text-white/65">
                {CULINARY_TRAINING.institution}
              </p>
              <p className="mt-5 text-sm leading-relaxed text-white/80">
                {CULINARY_TRAINING.description}
              </p>
              <p className="mt-4 border-t border-white/15 pt-4 text-sm leading-relaxed text-white/65">
                {CULINARY_TRAINING.goal}
              </p>
            </article>

            {ADDITIONAL_STUDIES.map((study, index) => {
              const Icon = index === 0 ? Palette : Music2;
              return (
                <article
                  key={study.title}
                  className="rounded-2xl border border-line bg-bone/70 p-7"
                >
                  <Icon className="h-6 w-6 text-emerald" />
                  <p className="eyebrow mt-6 text-muted">{study.period}</p>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
                    {study.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{study.institution}</p>
                  <p className="mt-5 text-sm leading-relaxed text-ink/75">
                    {study.description}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ---------------- Academic goals ---------------- */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <SectionHeading
              eyebrow="Looking ahead"
              title="Future academic goals."
              tone="light"
            />
            <div>
              <Reveal className="flex items-start gap-5">
                <Target className="mt-1 h-6 w-6 shrink-0 text-gold" />
                <p className="text-pretty text-lg leading-relaxed text-white/75">
                  {profile?.future_ambitions ??
                    "To pursue higher education, grow as a leader and creator, and contribute to my community through technology, media and sports."}
                </p>
              </Reveal>

              <Reveal
                delay={0.12}
                className="mt-12 flex flex-wrap gap-3"
              >
                <Link
                  href="/leadership"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-gold"
                >
                  Leadership & experience
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cv"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  Download my CV
                </Link>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
