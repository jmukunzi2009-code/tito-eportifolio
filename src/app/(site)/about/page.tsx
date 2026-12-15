import Link from "next/link";
import { ArrowRight, Compass, MapPin, Quote } from "lucide-react";
import { getEducation, getProfile, getSkills } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata = { title: "About" };

const DEFAULT_VALUES = [
  "Discipline",
  "Teamwork",
  "Curiosity",
  "Integrity",
  "Community",
  "Growth",
];

const DEFAULT_INTERESTS = [
  "Community service",
  "Youth leadership",
  "Volleyball",
  "Environmental conservation",
];

export default async function AboutPage() {
  const [profile, skills, education] = await Promise.all([
    getProfile(),
    getSkills(),
    getEducation(),
  ]);

  const name = profile?.full_name ?? "MUGISHA Tito";
  const values = profile?.values?.length ? profile.values : DEFAULT_VALUES;
  const interests = profile?.interests?.length
    ? profile.interests
    : DEFAULT_INTERESTS;
  const skillList = skills.filter((s) => s.category === "skill");
  const languages = skills.filter((s) => s.category === "language");

  return (
    <>
      <PageIntro
        eyebrow="About me"
        title={
          <>
            A story shaped by curiosity,
            <br className="hidden sm:block" /> discipline and service.
          </>
        }
        description={
          profile?.personal_intro ??
          "My journey is shaped by curiosity, discipline, teamwork and a desire to keep learning. Through leadership, sports, creative media and community engagement, I continue to discover ways to grow and contribute."
        }
        meta={[
          profile?.headline ?? "Student · Leader · Athlete · Creative",
          profile?.location ?? "Kirehe District, Rwanda",
        ]}
      />

      {/* ---------------- Portrait & introduction ---------------- */}
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <div className="relative">
                <Photo
                  src={profile?.photo_url}
                  alt={`Portrait of ${name}`}
                  className="aspect-[4/5] w-full rounded-[2px] shadow-lift"
                  sizes="(max-width: 1024px) 80vw, 34vw"
                  placeholderLabel="Portrait awaiting upload"
                />
                <div className="absolute -bottom-4 -left-4 h-20 w-20 border-l border-b border-gold/60" />
                <div className="absolute -top-4 -right-4 h-20 w-20 border-t border-r border-gold/60" />
              </div>
              <figcaption className="mt-8 flex items-center gap-3 text-xs text-muted">
                <MapPin className="h-3.5 w-3.5 text-emerald" />
                {profile?.hometown ?? "Kirehe District, Rwanda"}
              </figcaption>
            </Reveal>

            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-emerald">
                  <span className="h-px w-8 bg-emerald/50" />
                  Who I am
                </p>
                <h2 className="mt-6 font-display text-3xl leading-[1.12] text-ink sm:text-4xl">
                  {profile?.headline ??
                    "Student, leader, athlete and creative enthusiast."}
                </h2>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mt-7 text-pretty text-lg leading-relaxed text-ink/80">
                  {profile?.bio ??
                    "I am a young Rwandan student committed to growth, teamwork and community impact."}
                </p>
              </Reveal>

              <Reveal delay={0.16}>
                <div className="mt-10">
                  <p className="eyebrow text-muted">What I stand for</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {values.map((value) => (
                      <Badge key={value} tone="emerald">
                        {value}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Background & hometown ---------------- */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
            <SectionHeading
              eyebrow="Background"
              title="Rooted in community, raised on effort."
              tone="light"
            />
            <div>
              <Reveal>
                <p className="text-pretty text-lg leading-relaxed text-white/75">
                  {profile?.background ??
                    "Raised in Rwanda, my background is rooted in community, discipline and a strong drive to learn and lead."}
                </p>
              </Reveal>
              <Reveal delay={0.1} className="mt-10 grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="eyebrow text-white/40">Hometown</p>
                  <p className="mt-3 font-display text-xl">
                    {profile?.hometown ?? "Kirehe District, Rwanda"}
                  </p>
                </div>
                <div>
                  <p className="eyebrow text-white/40">Based in</p>
                  <p className="mt-3 font-display text-xl">
                    {profile?.location ?? "Kirehe District, Rwanda"}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Values ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Personal values"
            title="The principles behind every decision."
            description="These values guide how I learn, lead and contribute."
            className="max-w-2xl"
          />
          <RevealGroup className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, i) => (
              <RevealItem
                key={value}
                className="group flex flex-col gap-4 bg-paper p-8 transition-colors hover:bg-bone lg:p-10"
              >
                <span className="font-display text-sm text-emerald">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl leading-tight transition-colors group-hover:text-emerald">
                  {value}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* ---------------- Education & ambitions ---------------- */}
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading
                eyebrow="Education & ambitions"
                title="Learning with purpose."
                className="max-w-md"
              />
              {education.length ? (
                <Reveal delay={0.1} className="mt-10 space-y-6">
                  {education.map((item) => (
                    <div
                      key={item.id}
                      className="border-t border-line pt-6"
                    >
                      <p className="font-display text-xl leading-snug text-ink">
                        {item.institution}
                      </p>
                      <p className="mt-2 text-sm text-muted">
                        {[item.qualification, item.location]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {item.subject_combination ? (
                        <p className="mt-3 text-sm text-ink/70">
                          Subject combination:{" "}
                          <span className="font-medium text-emerald">
                            {item.subject_combination}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  ))}
                </Reveal>
              ) : null}
              <Reveal delay={0.15} className="mt-8">
                <Link
                  href="/journey"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
                >
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                    View the full journey
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <div className="border-l border-gold/40 pl-8">
                <Quote className="h-6 w-6 text-gold" />
                <p className="eyebrow mt-6 text-muted">Future aspirations</p>
                <p className="mt-4 text-pretty font-editorial text-2xl italic leading-snug text-ink">
                  {profile?.future_ambitions ??
                    "To pursue higher education, grow as a leader and creator, and contribute to my community through technology, media and sports."}
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------------- Interests & skills ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading
                eyebrow="Interests & passions"
                title="What keeps me moving."
                className="max-w-sm"
              />
              <RevealGroup className="mt-10 border-t border-line">
                {interests.map((interest, i) => (
                  <RevealItem
                    key={interest}
                    className="group flex items-baseline gap-6 border-b border-line py-5"
                  >
                    <span className="font-display text-xs text-emerald">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-xl text-ink transition-colors group-hover:text-emerald">
                      {interest}
                    </span>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>

            <div>
              <SectionHeading
                eyebrow="Skills & strengths"
                title="Built through practice."
                className="max-w-sm"
              />
              <Reveal delay={0.1} className="mt-10 space-y-8">
                <div>
                  <p className="eyebrow text-muted">Skills</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {skillList.map((skill) => (
                      <li key={skill.id}>
                        <Badge tone="light">{skill.name}</Badge>
                      </li>
                    ))}
                    {skillList.length === 0 ? (
                      <li className="text-sm text-muted">
                        Skills are being added.
                      </li>
                    ) : null}
                  </ul>
                </div>
                <div>
                  <p className="eyebrow text-muted">Languages</p>
                  <ul className="mt-4 space-y-3">
                    {languages.map((lang) => (
                      <li
                        key={lang.id}
                        className="flex items-center justify-between border-b border-line pb-3"
                      >
                        <span className="font-display text-lg text-ink">
                          {lang.name}
                        </span>
                        <span className="eyebrow text-emerald">
                          {lang.level ?? "—"}
                        </span>
                      </li>
                    ))}
                    {languages.length === 0 ? (
                      <li className="text-sm text-muted">
                        Languages are being added.
                      </li>
                    ) : null}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Philosophy ---------------- */}
      <section className="bg-emerald-deep py-20 text-white lg:py-32">
        <Container>
          <Reveal className="mx-auto max-w-4xl text-center">
            <span className="font-editorial text-6xl leading-none text-gold/60">
              &ldquo;
            </span>
            <blockquote className="mt-4 font-editorial text-2xl italic leading-snug sm:text-3xl lg:text-[2.6rem]">
              {profile?.philosophy ??
                "Driven by purpose and defined by action — I believe meaningful change comes through consistent effort, collaboration and a commitment to serve others."}
            </blockquote>
            <figcaption className="eyebrow mt-8 text-white/50">
              {name} · Personal philosophy
            </figcaption>
          </Reveal>

          <Reveal delay={0.15} className="mt-16 flex flex-wrap justify-center gap-3">
            <Link
              href="/journey"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-gold"
            >
              <Compass className="h-4 w-4" />
              Explore my journey
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Get in touch
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
