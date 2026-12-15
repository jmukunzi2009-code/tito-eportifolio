import Link from "next/link";
import { ArrowRight, Award, Download, Trophy } from "lucide-react";
import { getAchievements } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatFullDate, formatMonthYear } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Achievements & Awards" };

export default async function AchievementsPage() {
  const achievements = await getAchievements();
  const [lead, ...rest] = achievements;

  return (
    <>
      <PageIntro
        tone="dark"
        eyebrow="Achievements & awards"
        title={
          <>
            Recognition earned
            <br className="hidden sm:block" /> through teamwork.
          </>
        }
        description="Awards and milestones that reflect discipline, collaboration and consistent effort."
        meta={[`${achievements.length} recorded`]}
      />

      {achievements.length ? (
        <>
          {/* ---------------- Lead achievement ---------------- */}
          {lead ? (
            <section className="bg-ink pb-20 text-white lg:pb-28">
              <Container>
                <Reveal className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20">
                  <div>
                    <p className="eyebrow flex items-center gap-3 text-gold">
                      <Trophy className="h-4 w-4" />
                      {lead.category ?? "Achievement"}
                    </p>
                    <h2 className="mt-6 text-balance font-display text-4xl leading-[1.05] sm:text-5xl">
                      {lead.title}
                    </h2>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/60">
                      {lead.organization ? <span>{lead.organization}</span> : null}
                      {lead.date ? (
                        <span>{formatFullDate(lead.date)}</span>
                      ) : null}
                    </div>
                    {lead.description ? (
                      <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-white/70">
                        {lead.description}
                      </p>
                    ) : null}

                    {lead.documents.length ? (
                      <ul className="mt-8 flex flex-wrap gap-4">
                        {lead.documents.map((doc, i) => (
                          <li key={`${doc.url}-${i}`}>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 border-b border-gold/40 pb-0.5 text-sm font-medium text-gold transition-colors hover:border-gold"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {doc.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <Photo
                    src={lead.photo_url}
                    alt={lead.title}
                    className="aspect-[4/3] w-full rounded-[2px]"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    placeholderLabel="Award photograph"
                  />
                </Reveal>
              </Container>
            </section>
          ) : null}

          {/* ---------------- Timeline of the rest ---------------- */}
          {rest.length ? (
            <section className="bg-paper py-20 lg:py-28">
              <Container>
                <div className="flex items-center gap-4">
                  <Award className="h-5 w-5 text-emerald" />
                  <h2 className="font-display text-2xl text-ink">
                    Further milestones
                  </h2>
                </div>

                <RevealGroup className="mt-12 border-t border-line">
                  {rest.map((item) => (
                    <RevealItem
                      key={item.id}
                      className="grid gap-6 border-b border-line py-10 sm:grid-cols-[10rem_1fr] lg:grid-cols-[14rem_1fr] lg:gap-12"
                    >
                      <div>
                        <p className="eyebrow text-emerald">
                          {formatMonthYear(item.date) || "Date to be confirmed"}
                        </p>
                        {item.category ? (
                          <p className="mt-3">
                            <Badge tone="gold">{item.category}</Badge>
                          </p>
                        ) : null}
                      </div>
                      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                        <div>
                          <h3 className="font-display text-2xl leading-snug text-ink">
                            {item.title}
                          </h3>
                          {item.organization ? (
                            <p className="mt-2 text-sm text-muted">
                              {item.organization}
                            </p>
                          ) : null}
                          {item.description ? (
                            <p className="mt-4 text-pretty leading-relaxed text-ink/75">
                              {item.description}
                            </p>
                          ) : null}
                          {item.documents.length ? (
                            <ul className="mt-5 flex flex-wrap gap-4">
                              {item.documents.map((doc, i) => (
                                <li key={`${doc.url}-${i}`}>
                                  <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm font-medium text-emerald"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    {doc.label}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                        <Photo
                          src={item.photo_url}
                          alt={item.title}
                          className="aspect-[4/3] w-full rounded-[2px]"
                          sizes="(max-width: 1024px) 100vw, 25vw"
                          placeholderLabel="Award photograph"
                        />
                      </div>
                    </RevealItem>
                  ))}
                </RevealGroup>
              </Container>
            </section>
          ) : null}
        </>
      ) : (
        <section className="bg-paper py-20 lg:py-28">
          <Container>
            <EmptyState
              title="Achievements are being added"
              description="Awards, recognitions and milestones added from the dashboard will be presented here with premium gold detailing and a timeline."
            />
          </Container>
        </section>
      )}

      {/* ---------------- Closing ---------------- */}
      <section className="bg-emerald-deep py-20 text-white lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <Reveal>
              <h2 className="text-balance font-display text-3xl leading-[1.1] sm:text-4xl">
                Milestones are only the beginning.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65">
                Explore the leadership roles and projects behind these
                achievements.
              </p>
            </Reveal>
            <Reveal delay={0.12} className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/leadership"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-gold"
              >
                Leadership
              </Link>
              <Link
                href="/certificates"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Certificates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
