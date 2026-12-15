import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { getProjects } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/ui/reveal";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ProjectBrowser } from "@/components/projects/project-browser";
import { formatPeriod } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects & Initiatives" };

export default async function ProjectsPage() {
  const projects = await getProjects({ status: "published" });
  const featured = projects.find((p) => p.featured) ?? projects[0] ?? null;
  const rest = featured
    ? projects.filter((p) => p.id !== featured.id)
    : projects;

  return (
    <>
      <PageIntro
        eyebrow="Projects & initiatives"
        title={
          <>
            Things I build,
            <br className="hidden sm:block" /> lead and take part in.
          </>
        }
        description="From technology and community initiatives to media, environmental and sports projects — a growing record of work in progress and work completed."
      />

      {/* ---------------- Featured spotlight ---------------- */}
      {featured ? (
        <section className="bg-bone py-16 lg:py-20">
          <Container>
            <Reveal>
              <Link
                href={`/projects/${featured.slug}`}
                className="group grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16"
              >
                <div className="relative overflow-hidden">
                  <Photo
                    src={featured.cover_image_url}
                    alt={featured.title}
                    className="aspect-[16/11] w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    sizes="(max-width: 1024px) 100vw, 52vw"
                    priority
                    placeholderLabel="Featured project cover"
                  />
                </div>
                <div>
                  <p className="eyebrow flex items-center gap-2 text-gold">
                    <Star className="h-3.5 w-3.5" />
                    Featured project
                  </p>
                  <h2 className="mt-5 font-display text-3xl leading-tight text-ink transition-colors group-hover:text-emerald sm:text-4xl">
                    {featured.title}
                  </h2>
                  {featured.short_description ? (
                    <p className="mt-5 max-w-lg text-pretty leading-relaxed text-muted">
                      {featured.short_description}
                    </p>
                  ) : null}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Badge tone="emerald">{featured.category}</Badge>
                    {featured.start_date || featured.end_date ? (
                      <span className="text-xs text-muted">
                        {formatPeriod(
                          featured.start_date,
                          featured.end_date,
                          !featured.end_date
                        )}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink">
                    <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                      View project
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </Container>
        </section>
      ) : null}

      {/* ---------------- All projects ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          {projects.length ? (
            <>
              <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow flex items-center gap-3 text-emerald">
                    <span className="h-px w-8 bg-emerald/50" />
                    All projects
                  </p>
                  <h2 className="mt-5 font-display text-3xl leading-tight text-ink sm:text-4xl">
                    Explore the full collection
                  </h2>
                </div>
                <p className="max-w-sm text-sm text-muted">
                  {projects.length} published{" "}
                  {projects.length === 1 ? "project" : "projects"} across
                  categories including technology, community, media,
                  environment and sport.
                </p>
              </Reveal>

              <ProjectBrowser projects={rest.length ? rest : projects} />
            </>
          ) : (
            <EmptyState
              title="Projects are being added"
              description="Published projects will appear here automatically with filtering and search. In the meantime, explore the leadership and journey pages."
            />
          )}
        </Container>
      </section>
    </>
  );
}
