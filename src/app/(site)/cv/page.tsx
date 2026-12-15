import {
  ChefHat,
  Download,
  Mail,
  MapPin,
  Music2,
  Palette,
  Phone,
  Printer,
} from "lucide-react";
import {
  getAchievements,
  getEducation,
  getExperiences,
  getProfile,
  getSkills,
} from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { formatFullDate, formatPeriod, toWhatsApp } from "@/lib/utils";
import {
  ADDITIONAL_STUDIES,
  CULINARY_TRAINING,
  HOSPITALITY_PROFILE,
} from "@/lib/career-highlights";

export const dynamic = "force-dynamic";
export const metadata = { title: "CV / Résumé" };

export default async function CvPage() {
  const [profile, education, experiences, skills, achievements] =
    await Promise.all([
      getProfile(),
      getEducation(),
      getExperiences(),
      getSkills(),
      getAchievements(),
    ]);

  const name = profile?.full_name ?? "MUGISHA Tito";
  const headline = "Culinary Student · Aspiring Hospitality Professional";
  const email = profile?.email ?? "mugishatito44@gmail.com";
  const whatsapp = profile?.whatsapp ?? "079606362";
  const waHref = toWhatsApp(whatsapp);
  const location = profile?.location ?? "Kirehe District, Rwanda";

  const skillList = skills.filter((s) => s.category === "skill");
  const languages = skills.filter((s) => s.category === "language");
  const interests = profile?.interests ?? [];

  return (
    <>
      <PageIntro
        eyebrow="Curriculum vitae"
        title={
          <>
            The résumé, in full.
          </>
        }
        description="A hotel-focused résumé highlighting my current culinary studies, practical and theoretical learning, education, leadership and creative experience."
        meta={[email, whatsapp, location]}
      />

      <section className="bg-bone py-20 lg:py-28">
        <Container>
          {/* Actions */}
          <Reveal className="mb-10 flex flex-wrap items-center gap-3">
            <a
              href="/api/cv/pdf"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-emerald"
            >
              <Download className="h-4 w-4" />
              Download PDF CV
            </a>
            <a
              href="?print=1"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 px-6 text-sm font-medium text-ink transition-colors hover:border-ink/50"
            >
              <Printer className="h-4 w-4" />
              Print view
            </a>
          </Reveal>

          {/* Sheet */}
          <Reveal>
            <article className="border border-line bg-paper p-8 shadow-soft sm:p-12 lg:p-16">
              {/* Header */}
              <header className="border-b border-line pb-8">
                <h1 className="font-display text-4xl font-bold tracking-[-0.02em] text-ink sm:text-5xl">
                  {name}
                </h1>
                <p className="mt-3 font-editorial text-xl italic text-emerald">
                  {headline}
                </p>
                <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted">
                  <li className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gold" />
                    {email}
                  </li>
                  {waHref ? (
                    <li className="inline-flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gold" />
                      {whatsapp}
                    </li>
                  ) : null}
                  <li className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gold" />
                    {location}
                  </li>
                </ul>
              </header>

              <section className="mt-8 rounded-2xl border border-emerald/20 bg-emerald-deep p-6 text-white sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold">
                    <ChefHat className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="eyebrow text-gold">Hospitality focus · Current studies</p>
                    <h2 className="mt-3 font-display text-2xl font-semibold">
                      {CULINARY_TRAINING.title}
                    </h2>
                    <p className="mt-1 text-sm text-white/65">
                      {CULINARY_TRAINING.institution}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-white/80">
                      {CULINARY_TRAINING.description}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-white/65">
                      {CULINARY_TRAINING.goal}
                    </p>
                  </div>
                </div>
              </section>

              <div className="mt-12 grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
                {/* ---------- Main column ---------- */}
                <div className="space-y-12">
                  {/* Profile */}
                  <section>
                    <h2 className="eyebrow text-emerald">Professional profile</h2>
                    <p className="mt-5 text-pretty leading-relaxed text-ink/80">
                      {HOSPITALITY_PROFILE}
                    </p>
                  </section>

                  {/* Education */}
                  <section>
                    <h2 className="eyebrow text-emerald">Education</h2>
                    <div className="mt-6 space-y-7">
                      {education.map((item) => {
                        const period = formatPeriod(
                          item.start_date,
                          item.end_date,
                          item.status === "current"
                        );
                        return (
                          <div key={item.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-display text-xl text-ink">
                                {item.institution}
                              </h3>
                              {period ? (
                                <span className="text-xs text-muted">
                                  {period}
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-sm text-muted">
                              {[item.qualification, item.location]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            {item.subject_combination ? (
                              <p className="mt-2 text-sm text-ink/70">
                                Subject combination:{" "}
                                <span className="font-medium">
                                  {item.subject_combination}
                                </span>
                              </p>
                            ) : null}
                            {item.description ? (
                              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                                {item.description}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                      {education.length === 0 ? (
                        <p className="text-sm text-muted">
                          Education records are being added.
                        </p>
                      ) : null}
                    </div>
                  </section>

                  {/* Additional training and creative practice */}
                  <section>
                    <h2 className="eyebrow text-emerald">
                      Additional studies & creative practice
                    </h2>
                    <div className="mt-6 space-y-6">
                      {ADDITIONAL_STUDIES.map((study, index) => {
                        const Icon = index === 0 ? Palette : Music2;
                        return (
                          <div key={study.title} className="flex gap-4">
                            <Icon className="mt-1 h-5 w-5 shrink-0 text-gold" />
                            <div>
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-display text-lg font-medium text-ink">
                                  {study.title}
                                </h3>
                                <span className="text-xs text-muted">
                                  {study.period}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-muted">
                                {study.institution}
                              </p>
                              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                                {study.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Experience */}
                  <section>
                    <h2 className="eyebrow text-emerald">
                      Leadership & activities
                    </h2>
                    <div className="mt-6 space-y-8">
                      {experiences.map((exp) => {
                        const period = formatPeriod(
                          exp.start_date,
                          exp.end_date,
                          exp.is_current
                        );
                        return (
                          <div key={exp.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-display text-xl text-ink">
                                {exp.organization}
                              </h3>
                              {period ? (
                                <span className="text-xs text-muted">
                                  {period}
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-sm font-medium text-emerald">
                              {exp.position}
                              {exp.location ? (
                                <span className="font-normal text-muted">
                                  {" "}
                                  · {exp.location}
                                </span>
                              ) : null}
                            </p>
                            {exp.description ? (
                              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                                {exp.description}
                              </p>
                            ) : null}
                            {exp.responsibilities.length ? (
                              <ul className="mt-3 space-y-2">
                                {exp.responsibilities.map((r) => (
                                  <li
                                    key={r}
                                    className="flex gap-3 text-sm leading-relaxed text-ink/75"
                                  >
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                                    {r}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {exp.achievements.length ? (
                              <ul className="mt-3 space-y-2">
                                {exp.achievements.map((a) => (
                                  <li
                                    key={a}
                                    className="flex gap-3 text-sm leading-relaxed text-emerald"
                                  >
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-emerald" />
                                    {a}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        );
                      })}
                      {experiences.length === 0 ? (
                        <p className="text-sm text-muted">
                          Experience records are being added.
                        </p>
                      ) : null}
                    </div>
                  </section>
                </div>

                {/* ---------- Side column ---------- */}
                <div className="space-y-10">
                  <section>
                    <h2 className="eyebrow text-emerald">Skills</h2>
                    <ul className="mt-5 space-y-3">
                      {skillList.map((s) => (
                        <li
                          key={s.id}
                          className="border-b border-line pb-2 text-sm text-ink/80"
                        >
                          {s.name}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h2 className="eyebrow text-emerald">Languages</h2>
                    <ul className="mt-5 space-y-3">
                      {languages.map((l) => (
                        <li
                          key={l.id}
                          className="flex items-center justify-between border-b border-line pb-2 text-sm"
                        >
                          <span className="text-ink/80">{l.name}</span>
                          <span className="text-xs text-emerald">
                            {l.level ?? "—"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  {achievements.length ? (
                    <section>
                      <h2 className="eyebrow text-emerald">Awards</h2>
                      <ul className="mt-5 space-y-4">
                        {achievements.map((a) => (
                          <li key={a.id}>
                            <p className="text-sm font-medium text-ink">
                              {a.title}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {[a.organization, a.date ? formatFullDate(a.date) : null]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {interests.length ? (
                    <section>
                      <h2 className="eyebrow text-emerald">Interests</h2>
                      <RevealGroup className="mt-5 flex flex-wrap gap-2">
                        {interests.map((interest) => (
                          <RevealItem key={interest}>
                            <span className="rounded-full border border-line px-3 py-1.5 text-xs text-muted">
                              {interest}
                            </span>
                          </RevealItem>
                        ))}
                      </RevealGroup>
                    </section>
                  ) : null}
                </div>
              </div>
            </article>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
