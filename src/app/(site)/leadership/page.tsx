import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { getExperiences } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { ExperienceBlock } from "@/components/leadership/experience-block";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leadership & Experience" };

export default async function LeadershipPage() {
  const experiences = await getExperiences();

  const orgCount = new Set(experiences.map((e) => e.organization)).size;
  const currentCount = experiences.filter((e) => e.is_current).length;

  const glance = [
    { label: "Roles held", value: String(experiences.length) },
    { label: "Organizations", value: String(orgCount) },
    { label: "Currently active", value: String(currentCount) },
    {
      label: "Focus",
      value: "Leadership · Sport · Environment · Media",
    },
  ];

  return (
    <>
      <PageIntro
        tone="dark"
        eyebrow="Leadership & experience"
        title={
          <>
            Responsibility, teamwork
            <br className="hidden sm:block" /> and measurable impact.
          </>
        }
        description="Every role I have taken on has taught me something about discipline, collaboration and leading by example. Here is where I have served."
      />

      {/* ---------------- At a glance ---------------- */}
      {experiences.length ? (
        <section className="bg-ink pb-16 lg:pb-20">
          <Container>
            <RevealGroup className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {glance.map((item) => (
                <RevealItem key={item.label} className="bg-ink p-7">
                  <p className="eyebrow text-white/40">{item.label}</p>
                  <p className="mt-3 font-display text-2xl leading-snug text-white">
                    {item.value}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          </Container>
        </section>
      ) : null}

      {/* ---------------- Experiences ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          {experiences.length ? (
            <div className="space-y-24 lg:space-y-32">
              {experiences.map((experience, i) => (
                <ExperienceBlock
                  key={experience.id}
                  experience={experience}
                  index={i}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Experience records are being added"
              description="Leadership, volunteering and extracurricular roles added from the dashboard will appear here."
            />
          )}
        </Container>
      </section>

      {/* ---------------- Closing ---------------- */}
      <section className="bg-emerald-deep py-20 text-white lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-gold">
                  <Trophy className="h-4 w-4" />
                  Leadership in action
                </p>
                <h2 className="mt-5 text-balance font-display text-3xl leading-[1.1] sm:text-4xl">
                  See how these roles turn into results.
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/projects"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-gold"
              >
                Projects & initiatives
              </Link>
              <Link
                href="/achievements"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Achievements
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
