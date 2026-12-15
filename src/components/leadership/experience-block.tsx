import { Building2, MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { Collapsible } from "@/components/ui/collapsible";
import { MembershipCompare } from "@/components/leadership/membership-compare";
import { cn, formatPeriod } from "@/lib/utils";
import type { Experience } from "@/lib/types";

export function ExperienceBlock({
  experience,
  index,
}: {
  experience: Experience;
  index: number;
}) {
  const period = formatPeriod(
    experience.start_date,
    experience.end_date,
    experience.is_current
  );
  const flip = index % 2 === 1;
  const images = experience.images.slice(0, 2);
  const hasGrowth =
    experience.membership_before != null && experience.membership_after != null;

  return (
    <article className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      {/* -------- Text -------- */}
      <Reveal className={cn(flip && "lg:order-2")}>
        <div className="flex items-center gap-4">
          <span className="font-display text-sm text-emerald">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="h-px flex-1 bg-line lg:max-w-[4rem]" />
          {period ? (
            <span className="eyebrow text-muted">{period}</span>
          ) : null}
          {experience.is_current ? (
            <Badge tone="emerald">Current</Badge>
          ) : null}
        </div>

        <h3 className="mt-6 font-display text-3xl leading-tight text-ink sm:text-4xl">
          {experience.organization}
        </h3>

        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <Building2 className="h-4 w-4 text-emerald" />
            {experience.position}
          </span>
          {experience.location ? (
            <span className="inline-flex items-center gap-2 text-muted">
              <MapPin className="h-4 w-4 text-gold" />
              {experience.location}
            </span>
          ) : null}
        </p>

        {experience.description ? (
          <p className="mt-6 text-pretty leading-relaxed text-ink/75">
            {experience.description}
          </p>
        ) : null}

        {experience.responsibilities.length ? (
          <ul className="mt-7 space-y-3">
            {experience.responsibilities.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink/75">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        {experience.achievements.length || hasGrowth ? (
          <Collapsible label="Impact & recognition" defaultOpen className="mt-9">
            <div className="space-y-6">
              {experience.achievements.length ? (
                <ul className="space-y-3">
                  {experience.achievements.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 text-sm leading-relaxed text-ink/80"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              {hasGrowth ? (
                <MembershipCompare
                  before={experience.membership_before as number}
                  after={experience.membership_after as number}
                />
              ) : null}
            </div>
          </Collapsible>
        ) : null}
      </Reveal>

      {/* -------- Media -------- */}
      <Reveal delay={0.1} className={cn(flip && "lg:order-1")}>
        <div className="grid gap-4">
          {images.length ? (
            images.map((src, i) => (
              <Photo
                key={src + i}
                src={src}
                alt={`${experience.organization} — activity photograph ${i + 1}`}
                className={cn(
                  "w-full rounded-[2px]",
                  i === 0 ? "aspect-[4/3]" : "aspect-[16/10]"
                )}
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            ))
          ) : (
            <Photo
              src={null}
              alt={`${experience.organization} activity`}
              className="aspect-[4/3] w-full rounded-[2px]"
              sizes="(max-width: 1024px) 100vw, 45vw"
              placeholderLabel="Team / activity photograph"
            />
          )}

          {experience.videos.map((src, i) => (
            <video
              key={src + i}
              className="aspect-video w-full rounded-[2px] bg-ink"
              controls
              preload="metadata"
              playsInline
            >
              <source src={src} />
              Your browser does not support the video tag.
            </video>
          ))}
        </div>
      </Reveal>
    </article>
  );
}
