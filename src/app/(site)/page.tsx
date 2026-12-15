import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChefHat,
  Compass,
  Mail,
  Sparkles,
} from "lucide-react";
import { getHero, getMedia, getProfile, getProjects } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HomeHero } from "@/components/home/home-hero";
import { ProjectCard } from "@/components/site/project-card";
import { CULINARY_TRAINING } from "@/lib/career-highlights";

export const dynamic = "force-dynamic";

const FOCUS_AREAS = [
  "Leadership",
  "Volleyball",
  "Community Service",
  "Media & Storytelling",
  "Environmental Conservation",
];

export default async function HomePage() {
  const [profile, hero, projects, media] = await Promise.all([
    getProfile(),
    getHero(),
    getProjects({ status: "published" }),
    getMedia({}),
  ]);

  const name = profile?.full_name ?? "MUGISHA Tito";
  const featured = (projects.filter((p) => p.featured).length
    ? projects.filter((p) => p.featured)
    : projects
  ).slice(0, 3);

  const shots = media.filter((m) => m.type === "image").slice(0, 5);

  return (
    <>
      <HomeHero
        name={name}
        headline={hero?.headline ?? "Driven by Purpose. Defined by Action."}
        supporting={
          hero?.supporting_text ??
          "A young Rwandan student, leader and creative enthusiast committed to growth, teamwork, community impact and meaningful opportunities."
        }
        videoUrl={hero?.background_video_url ?? null}
        imageUrl={hero?.background_image_url ?? null}
        photoUrl={hero?.profile_photo_url ?? profile?.photo_url ?? null}
        ctas={hero?.cta_buttons ?? []}
      />

      {/* ---------------- Hospitality focus ---------------- */}
      <section className="relative overflow-hidden bg-emerald-deep py-12 text-white sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10"
        />
        <Container className="relative">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
            <div className="max-w-3xl">
              <p className="eyebrow flex items-center gap-3 text-gold">
                <ChefHat className="h-4 w-4" />
                Hospitality career focus
              </p>
              <h2 className="mt-4 text-balance font-display text-2xl font-semibold leading-tight sm:text-3xl">
                {CULINARY_TRAINING.title}: learning through theory and practice.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                {CULINARY_TRAINING.description} I am looking for an opportunity
                to grow and contribute in a hotel environment.
              </p>
            </div>
            <Link
              href="/cv"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-ink transition-colors hover:bg-white"
            >
              View my hotel-focused CV
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Container>
      </section>

      {/* ---------------- Positioning statement ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-emerald">
                  <span className="h-px w-8 bg-emerald/50" />
                  The Portfolio
                </p>
                <h2 className="mt-6 text-balance font-display text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.9rem]">
                  A digital identity built on discipline, curiosity and action.
                </h2>
              </Reveal>
              <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-2">
                {FOCUS_AREAS.map((area) => (
                  <Badge key={area} tone="light">
                    {area}
                  </Badge>
                ))}
              </Reveal>
            </div>

            <div className="lg:pt-3">
              <Reveal delay={0.05}>
                <p className="text-pretty text-lg leading-relaxed text-ink/80">
                  {profile?.personal_intro ??
                    "My journey is shaped by curiosity, discipline, teamwork and a desire to keep learning. Through leadership, sports, creative media and community engagement, I continue to discover ways to grow and contribute."}
                </p>
              </Reveal>
              <Reveal delay={0.15} className="mt-8">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
                >
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                    Read the full story
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- Highlights ---------------- */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Where I contribute"
            title={
              <>
                Five threads that run through
                <br className="hidden sm:block" /> everything I do.
              </>
            }
            tone="light"
            className="max-w-3xl"
          />

          <RevealGroup className="mt-14 divide-y divide-white/10 border-t border-white/10">
            {(hero?.highlights?.length
              ? hero.highlights
              : FOCUS_AREAS.map((t) => ({ title: t, description: "" }))
            ).map((item, i) => (
              <RevealItem
                key={item.title}
                className="group grid gap-3 py-7 sm:grid-cols-[3rem_1fr_1.2fr] sm:items-baseline sm:gap-8 lg:py-9"
              >
                <span className="font-display text-sm text-gold/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-2xl leading-tight transition-colors group-hover:text-gold sm:text-[1.75rem]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/55">
                  {item.description}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* ---------------- Featured projects ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Selected work"
              title="Projects & initiatives"
              description="A growing record of the things I build, lead and take part in."
              className="max-w-2xl"
            />
            {projects.length ? (
              <Reveal delay={0.1}>
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
                >
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                    All projects
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Reveal>
            ) : null}
          </div>

          {featured.length ? (
            <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {featured.map((project, i) => (
                <Reveal key={project.id} delay={i * 0.08}>
                  <ProjectCard project={project} priority={i === 0} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-12">
              <EmptyState
                title="Projects are being added"
                description="Published projects will appear here automatically. In the meantime, explore the leadership and journey pages."
              />
            </div>
          )}
        </Container>
      </section>

      {/* ---------------- Media band ---------------- */}
      <section className="relative overflow-hidden bg-ink-soft py-20 text-white lg:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Media studio"
              title="Photography & film"
              tone="light"
              description="Moments from training, leadership, conservation and creative work."
              className="max-w-2xl"
            />
            <Reveal delay={0.1}>
              <Link
                href="/media"
                className="group inline-flex items-center gap-2 text-sm font-medium text-white/80"
              >
                <span className="border-b border-white/25 pb-0.5 transition-colors group-hover:border-gold group-hover:text-gold">
                  Enter the studio
                </span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {(shots.length
              ? shots
              : Array.from({ length: 5 }).map(() => null)
            ).map((item, i) => (
              <Reveal
                key={item?.id ?? `ph-${i}`}
                delay={i * 0.06}
                className={
                  i === 0
                    ? "col-span-2 row-span-2 sm:col-span-2 sm:row-span-2"
                    : ""
                }
              >
                <Photo
                  src={item?.url ?? null}
                  alt={item?.caption ?? "Photography placeholder"}
                  kind="image"
                  className={
                    i === 0
                      ? "aspect-square w-full"
                      : "aspect-square w-full"
                  }
                  sizes="(max-width: 640px) 50vw, 25vw"
                  placeholderLabel="Photo"
                />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-6 flex items-center gap-2 text-xs text-white/40">
            <Sparkles className="h-3.5 w-3.5 text-gold/70" />
            Real photographs and films are uploaded and managed from the
            administrator dashboard.
          </Reveal>
        </Container>
      </section>

      {/* ---------------- Philosophy quote ---------------- */}
      <section className="bg-bone py-20 lg:py-32">
        <Container>
          <Reveal className="mx-auto max-w-4xl text-center">
            <span className="font-editorial text-6xl leading-none text-gold/50">
              &ldquo;
            </span>
            <blockquote className="mt-4 font-editorial text-2xl italic leading-snug text-ink sm:text-3xl lg:text-[2.6rem]">
              {profile?.philosophy ??
                "Driven by purpose and defined by action — I believe meaningful change comes through consistent effort, collaboration and a commitment to serve others."}
            </blockquote>
            <figcaption className="mt-8 eyebrow text-muted">
              {profile?.full_name ?? "Mugisha Tito"} · Personal philosophy
            </figcaption>
          </Reveal>
        </Container>
      </section>

      {/* ---------------- Closing CTA ---------------- */}
      <section className="bg-emerald-deep py-20 text-white lg:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-gold">
                  <Compass className="h-4 w-4" />
                  Open to opportunities
                </p>
                <h2 className="mt-5 text-balance font-display text-3xl leading-[1.1] sm:text-4xl lg:text-[3rem]">
                  Let&rsquo;s build something meaningful together.
                </h2>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                  Whether it is a leadership initiative, a creative
                  collaboration or a conversation about the future — I would be
                  glad to hear from you.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-gold"
              >
                <Mail className="h-4 w-4" />
                Contact me
              </Link>
              <Link
                href="/cv"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                View my CV
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
