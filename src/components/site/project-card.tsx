import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

export function ProjectCard({
  project,
  className,
  priority,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn("group block", className)}
    >
      <div className="relative overflow-hidden">
        <Photo
          src={project.cover_image_url}
          alt={project.title}
          className="aspect-[4/3] w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={priority}
          placeholderLabel="Project cover"
        />
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge tone="dark" className="border-white/20 bg-ink/70 text-white/85 backdrop-blur">
            {project.category}
          </Badge>
          {project.featured ? (
            <Badge tone="gold" className="bg-gold/90 text-ink">
              Featured
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl leading-snug text-ink transition-colors group-hover:text-emerald">
            {project.title}
          </h3>
          {project.short_description ? (
            <p className="mt-2 line-clamp-2 max-w-md text-sm leading-relaxed text-muted">
              {project.short_description}
            </p>
          ) : null}
        </div>
        <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/12 text-ink transition-all duration-300 group-hover:border-emerald group-hover:bg-emerald group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
