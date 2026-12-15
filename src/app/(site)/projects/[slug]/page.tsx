import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Download,
  FileText,
  Target,
  Users,
} from "lucide-react";
import { getMedia, getProjectBySlug } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { formatPeriod } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug).catch(() => null);
  return {
    title: project?.title ?? "Project",
    description: project?.short_description ?? undefined,
  };
}

function statusLabel(status: string) {
  if (status === "draft") return "Draft";
  if (status === "archived") return "Archived";
  return "Published";
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug).catch(() => null);

  if (!project || project.status !== "published") {
    notFound();
  }

  const media = await getMedia({ projectId: project.id }).catch(() => []);
  const images = media.filter((m) => m.type === "image");
  const videos = media.filter((m) => m.type === "video");
  const period = formatPeriod(
    project.start_date,
    project.end_date,
    !project.end_date
  );

  const sections = [
    { label: "Objectives", items: project.objectives, icon: Target },
    { label: "Activities", items: project.activities, icon: CalendarDays },
    { label: "Outcomes", items: project.outcomes, icon: ArrowUpRight },
  ].filter((s) => s.items.length);

  const paragraphs = (project.full_description ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article>
      {/* ---------------- Hero ---------------- */}
      <section className="relative isolate flex min-h-[70vh] flex-col justify-end overflow-hidden bg-ink pt-32 pb-14 text-white lg:min-h-[78vh] lg:pb-20">
        <div className="absolute inset-0 -z-10">
          <Photo
            src={project.cover_image_url}
            alt={project.title}
            className="h-full w-full"
            sizes="100vw"
            priority
            placeholderLabel="Project cover image"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>

        <Container className="relative">
          <Reveal>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-xs text-white/70 transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" />
              All projects
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="mt-8 flex flex-wrap items-center gap-3">
            <Badge tone="dark" className="border-white/20 bg-white/10 text-white">
              {project.category}
            </Badge>
            {project.featured ? (
              <Badge tone="gold" className="bg-gold/90 text-ink">
                Featured
              </Badge>
            ) : null}
            {period ? (
              <span className="eyebrow text-white/60">{period}</span>
            ) : null}
          </Reveal>

          <Reveal delay={0.14}>
            <h1 className="mt-6 max-w-4xl text-balance font-display text-4xl leading-[1.03] font-bold tracking-[-0.02em] sm:text-5xl lg:text-[3.6rem]">
              {project.title}
            </h1>
          </Reveal>

          {project.short_description ? (
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/70">
                {project.short_description}
              </p>
            </Reveal>
          ) : null}
        </Container>
      </section>

      {/* ---------------- Body ---------------- */}
      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <div>
              {paragraphs.length ? (
                <Reveal className="space-y-6">
                  {paragraphs.map((p, i) => (
                    <p
                      key={i}
                      className="text-pretty text-lg leading-relaxed text-ink/80"
                    >
                      {p}
                    </p>
                  ))}
                </Reveal>
              ) : null}

              {sections.length ? (
                <div className="mt-14 space-y-12">
                  {sections.map((section, i) => (
                    <Reveal key={section.label} delay={i * 0.06}>
                      <div className="flex items-center gap-4 border-t border-line pt-8">
                        <section.icon className="h-5 w-5 text-emerald" />
                        <h2 className="font-display text-2xl text-ink">
                          {section.label}
                        </h2>
                      </div>
                      <ul className="mt-6 space-y-4">
                        {section.items.map((item, j) => (
                          <li
                            key={j}
                            className="flex gap-4 text-[15px] leading-relaxed text-ink/75"
                          >
                            <span className="font-display text-xs text-gold">
                              {String(j + 1).padStart(2, "0")}
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  ))}
                </div>
              ) : null}

              {/* Gallery */}
              {images.length ? (
                <div className="mt-16">
                  <h2 className="font-display text-2xl text-ink">Gallery</h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {images.map((img, i) => (
                      <Photo
                        key={img.id}
                        src={img.url}
                        alt={img.caption ?? `${project.title} image ${i + 1}`}
                        className="aspect-[4/3] w-full rounded-[2px]"
                        sizes="(max-width: 768px) 100vw, 40vw"
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {videos.length ? (
                <div className="mt-16">
                  <h2 className="font-display text-2xl text-ink">Videos</h2>
                  <div className="mt-6 grid gap-6">
                    {videos.map((video) => (
                      <figure key={video.id}>
                        <video
                          className="aspect-video w-full rounded-[2px] bg-ink"
                          controls
                          preload="metadata"
                          playsInline
                          poster={video.thumbnail_url ?? undefined}
                        >
                          <source src={video.url} />
                          Your browser does not support the video tag.
                        </video>
                        {video.caption ? (
                          <figcaption className="mt-3 text-xs text-muted">
                            {video.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* -------- Sidebar -------- */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-line bg-bone/60 p-8">
                <p className="eyebrow text-muted">Project details</p>

                <dl className="mt-6 space-y-5 text-sm">
                  <div>
                    <dt className="text-muted">Category</dt>
                    <dd className="mt-1 font-medium text-ink">
                      {project.category}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Status</dt>
                    <dd className="mt-1 font-medium text-ink">
                      {statusLabel(project.status)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Timeline</dt>
                    <dd className="mt-1 font-medium text-ink">
                      {period || "—"}
                    </dd>
                  </div>
                </dl>

                {project.team_members.length ? (
                  <div className="mt-8 border-t border-line pt-6">
                    <p className="eyebrow flex items-center gap-2 text-muted">
                      <Users className="h-3.5 w-3.5" />
                      Team
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-ink/80">
                      {project.team_members.map((member, i) => (
                        <li key={`${member.name}-${i}`}>
                          {member.name}
                          {member.role ? (
                            <span className="text-muted"> · {member.role}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {project.external_links.length ? (
                  <div className="mt-8 border-t border-line pt-6">
                    <p className="eyebrow text-muted">Links</p>
                    <ul className="mt-3 space-y-3">
                      {project.external_links.map((link, i) => (
                        <li key={`${link.url}-${i}`}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 text-sm font-medium text-emerald"
                          >
                            {link.label}
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {project.documents.length ? (
                  <div className="mt-8 border-t border-line pt-6">
                    <p className="eyebrow flex items-center gap-2 text-muted">
                      <FileText className="h-3.5 w-3.5" />
                      Documents
                    </p>
                    <ul className="mt-3 space-y-3">
                      {project.documents.map((doc, i) => (
                        <li key={`${doc.url}-${i}`}>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-emerald"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {doc.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              <Link
                href="/contact"
                className="mt-6 flex items-center justify-between gap-4 border border-line p-6 transition-colors hover:border-emerald"
              >
                <span>
                  <span className="block font-display text-lg text-ink">
                    Interested in this work?
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    Let&rsquo;s talk about it.
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-emerald" />
              </Link>
            </aside>
          </div>
        </Container>
      </section>
    </article>
  );
}
