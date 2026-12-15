import Link from "next/link";
import { ArrowRight, Languages, Sparkles } from "lucide-react";
import { getProfile, getSkills } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata = { title: "Skills & Interests" };

const FALLBACK_INTERESTS = [
  "Community service",
  "Youth leadership",
  "Volleyball",
  "Environmental conservation",
];

export default async function SkillsPage() {
  const [skills, profile] = await Promise.all([getSkills(), getProfile()]);

  const skillList = skills.filter((s) => s.category === "skill");
  const languages = skills.filter((s) => s.category === "language");
  const interestRows = skills.filter((s) => s.category === "interest");
  const interests = interestRows.length
    ? interestRows.map((s) => s.name)
    : profile?.interests?.length
      ? profile.interests
      : FALLBACK_INTERESTS;

  return (
    <>
      <PageIntro
        eyebrow="Skills & interests"
        title={
          <>
            Strengths built
            <br className="hidden sm:block" /> through practice.
          </>
        }
        description="Capabilities developed through leadership, sport, creative media and community work — described honestly, without invented ratings."
      />

      {/* ---------------- Skills ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Skills"
            title="What I bring to a team."
            className="max-w-2xl"
          />

          {skillList.length ? (
            <RevealGroup className="mt-14 border-t border-line">
              {skillList.map((skill, i) => (
                <RevealItem
                  key={skill.id}
                  className="group grid items-baseline gap-4 border-b border-line py-8 sm:grid-cols-[3rem_1fr_1.4fr] sm:gap-8"
                >
                  <span className="font-display text-sm text-emerald">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-2xl leading-tight text-ink transition-colors group-hover:text-emerald sm:text-3xl">
                    {skill.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {skill.description ??
                      "Developed through hands-on experience and continuous practice."}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          ) : (
            <div className="mt-12">
              <EmptyState
                title="Skills are being added"
                description="Skills added from the dashboard will appear here."
              />
            </div>
          )}
        </Container>
      </section>

      {/* ---------------- Languages ---------------- */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <SectionHeading
              eyebrow="Languages"
              title="Communicating across cultures."
              tone="light"
            />
            <div>
              {languages.length ? (
                <RevealGroup className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2">
                  {languages.map((lang) => (
                    <RevealItem key={lang.id} className="bg-ink p-8">
                      <Languages className="h-5 w-5 text-gold" />
                      <p className="mt-6 font-display text-2xl text-white">
                        {lang.name}
                      </p>
                      <p className="eyebrow mt-3 text-gold">
                        {lang.level ?? "—"}
                      </p>
                    </RevealItem>
                  ))}
                </RevealGroup>
              ) : (
                <p className="text-sm text-white/60">
                  Languages are being added.
                </p>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Interests ---------------- */}
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Interests"
            title="What I care about."
            description="The causes and activities that keep me motivated."
            className="max-w-2xl"
          />
          <RevealGroup className="mt-12 flex flex-wrap gap-3">
            {interests.map((interest) => (
              <RevealItem key={interest}>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-3 text-sm text-ink transition-colors hover:border-emerald hover:text-emerald">
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  {interest}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.1} className="mt-14">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
            >
              <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                Work with me
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
