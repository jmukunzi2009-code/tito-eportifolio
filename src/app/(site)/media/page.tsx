import { ImageIcon, Sparkles } from "lucide-react";
import { getMedia, getMediaCollections } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { EmptyState } from "@/components/ui/empty-state";
import { PhotoGallery, VideoGallery } from "@/components/media/media-gallery";
import { CinematicBand } from "@/components/media/cinematic-band";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media Studio" };

const PLACEHOLDER_ASPECTS = [
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[4/3]",
  "aspect-[3/4]",
  "aspect-[5/4]",
  "aspect-[4/3]",
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[4/5]",
];

const ACTIVITY_AREAS = [
  "Volleyball training & competitions",
  "Leadership activities",
  "Nature conservation",
  "Tree planting",
  "Media activities",
  "School & community events",
  "Personal creative work",
];

export default async function MediaPage() {
  const [images, videos, collections] = await Promise.all([
    getMedia({ type: "image" }),
    getMedia({ type: "video" }),
    getMediaCollections(),
  ]);

  const cinematic = videos[0] ?? null;

  return (
    <>
      <PageIntro
        tone="dark"
        eyebrow="Media studio"
        title={
          <>
            Photography, film
            <br className="hidden sm:block" /> and visual storytelling.
          </>
        }
        description="A creative production space documenting training, leadership, conservation and community work — captured through photography and video."
        meta={[
          `${images.length} photographs`,
          `${videos.length} videos`,
          `${collections.length} collections`,
        ]}
      />

      {/* ---------------- Photography ---------------- */}
      <section className="bg-ink py-16 text-white lg:py-24">
        <Container>
          <SectionHeading
            eyebrow="Photography"
            title="Moments & frames"
            tone="light"
            description="Camera work from training sessions, events, conservation activities and creative projects."
            className="max-w-2xl"
          />

          <div className="mt-12">
            {images.length ? (
              <PhotoGallery items={images} />
            ) : (
              <>
                <div className="columns-2 gap-4 md:columns-3 [&>*]:mb-4">
                  {PLACEHOLDER_ASPECTS.map((aspect, i) => (
                    <div key={i} className="break-inside-avoid">
                      <Photo
                        src={null}
                        alt="Photography placeholder"
                        kind="image"
                        className={`w-full ${aspect}`}
                        sizes="(max-width: 768px) 50vw, 33vw"
                        placeholderLabel="Photograph"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-8 flex items-center gap-2 text-xs text-white/40">
                  <ImageIcon className="h-3.5 w-3.5 text-gold/70" />
                  Placeholders shown — real photographs are uploaded from the
                  administrator dashboard.
                </p>
              </>
            )}
          </div>
        </Container>
      </section>

      {/* ---------------- Cinematic feature ---------------- */}
      <CinematicBand
        videoUrl={cinematic?.url ?? null}
        imageUrl={cinematic?.thumbnail_url ?? null}
        title={cinematic?.caption ?? "A cinematic look at life in motion."}
        description={
          cinematic?.description ??
          "Wide-format films documenting training, teamwork, conservation and community moments. Uploaded and managed by the administrator."
        }
      />

      {/* ---------------- Video gallery ---------------- */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Videography"
            title="Films & clips"
            tone="light"
            description="Video work edited from training, matches, events and personal creative projects."
            className="max-w-2xl"
          />

          <div className="mt-12">
            {videos.length ? (
              <VideoGallery items={videos} />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <Photo
                      src={null}
                      alt="Video placeholder"
                      kind="video"
                      className="aspect-video w-full"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      placeholderLabel="Video"
                    />
                    <p className="mt-4 font-display text-lg text-white/70">
                      Awaiting upload
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* ---------------- Activity stories ---------------- */}
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Activity stories"
            title="Collections by activity"
            description="Media is organised into collections by activity, project, event, date and category."
            className="max-w-2xl"
          />

          {collections.length ? (
            <RevealGroup className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((collection) => {
                const count = [...images, ...videos].filter(
                  (m) => m.collection_id === collection.id
                ).length;
                return (
                  <RevealItem
                    key={collection.id}
                    className="group flex flex-col gap-3 bg-paper p-8 transition-colors hover:bg-bone"
                  >
                    <span className="eyebrow text-emerald">
                      {collection.type}
                    </span>
                    <span className="font-display text-xl text-ink transition-colors group-hover:text-emerald">
                      {collection.name}
                    </span>
                    {collection.description ? (
                      <span className="text-sm leading-relaxed text-muted">
                        {collection.description}
                      </span>
                    ) : null}
                    <span className="mt-2 text-xs text-muted">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </RevealItem>
                );
              })}
            </RevealGroup>
          ) : (
            <div className="mt-12">
              <EmptyState
                title="Collections are being created"
                description="Media collections will appear here once created in the dashboard. Story areas include:"
              />
              <ul className="mt-6 flex flex-wrap gap-2">
                {ACTIVITY_AREAS.map((area) => (
                  <li
                    key={area}
                    className="rounded-full border border-line bg-paper px-4 py-2 text-xs text-muted"
                  >
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Reveal
            delay={0.1}
            className="mt-12 flex items-center gap-2 text-xs text-muted"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald" />
            No photographs or films are invented — every item is uploaded by
            the administrator and stored securely in Cloudinary.
          </Reveal>
        </Container>
      </section>
    </>
  );
}
