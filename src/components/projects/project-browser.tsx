"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { ProjectCard } from "@/components/site/project-card";
import { PROJECT_CATEGORIES } from "@/lib/types";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "newest" | "oldest" | "az";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "az", label: "A–Z" },
];

export function ProjectBrowser({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortKey>("featured");

  const categories = useMemo(() => {
    const present = Array.from(new Set(projects.map((p) => p.category)));
    return [
      ...PROJECT_CATEGORIES.filter((c) => present.includes(c)),
      ...present.filter((c) => !(PROJECT_CATEGORIES as readonly string[]).includes(c)),
    ];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const haystack = [p.title, p.short_description, p.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchCat && (!q || haystack.includes(q));
    });

    const sorted = [...list];
    switch (sort) {
      case "az":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
        sorted.sort(
          (a, b) =>
            +new Date(b.created_at ?? 0) - +new Date(a.created_at ?? 0)
        );
        break;
      case "oldest":
        sorted.sort(
          (a, b) =>
            +new Date(a.created_at ?? 0) - +new Date(b.created_at ?? 0)
        );
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) ||
            a.sort_order - b.sort_order
        );
    }
    return sorted;
  }, [projects, query, category, sort]);

  return (
    <div>
      {/* ---------------- Toolbar ---------------- */}
      <div className="flex flex-col gap-6 border-y border-line py-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-11 w-full rounded-full border border-line bg-bone pl-11 pr-10 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-emerald"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <span className="eyebrow mr-1 text-muted">Sort</span>
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSort(s.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors",
                sort === s.key
                  ? "border-ink bg-ink text-white"
                  : "border-line text-ink/65 hover:border-ink/40 hover:text-ink"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---------------- Category filter ---------------- */}
      {categories.length > 1 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-4 py-2 text-[12px] font-medium transition-all",
                category === c
                  ? "border-emerald bg-emerald text-white"
                  : "border-line text-ink/65 hover:border-emerald/50 hover:text-emerald"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      <p className="mt-6 text-xs text-muted">
        {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {category !== "All" ? ` in ${category}` : ""}
      </p>

      {/* ---------------- Grid ---------------- */}
      {filtered.length ? (
        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filtered.map((project, i) => (
            <ProjectCard key={project.id} project={project} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-12 border border-dashed border-line bg-bone/50 p-12 text-center">
          <p className="font-display text-xl text-ink">No projects found</p>
          <p className="mt-2 text-sm text-muted">
            Try a different search term or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-6 inline-flex h-10 items-center rounded-full border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
