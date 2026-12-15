import Link from "next/link";
import { ArrowRight, BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { getCertificates } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/ui/reveal";
import { CertificateGallery } from "@/components/certificates/certificate-gallery";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certificates & Qualifications" };

export default async function CertificatesPage() {
  const certificates = await getCertificates({ publishedOnly: true });

  return (
    <>
      <PageIntro
        eyebrow="Certificates & qualifications"
        title={
          <>
            Verified credentials,
            <br className="hidden sm:block" /> presented with clarity.
          </>
        }
        description="Certificates and qualifications with issuing institutions, dates and verification links where available."
        meta={[
          `${certificates.length} ${
            certificates.length === 1 ? "certificate" : "certificates"
          } published`,
        ]}
      />

      <section className="bg-paper py-20 lg:py-28">
        <Container>
          {certificates.length ? (
            <CertificateGallery items={certificates} />
          ) : (
            <Reveal className="grid gap-12 border border-dashed border-line bg-bone/50 p-10 sm:p-16 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20">
              <div>
                <span className="eyebrow text-emerald">Coming soon</span>
                <h2 className="mt-6 font-display text-3xl leading-tight text-ink sm:text-4xl">
                  A dedicated gallery for every credential.
                </h2>
                <p className="mt-6 max-w-lg text-pretty leading-relaxed text-muted">
                  This section is intentionally empty until real certificates
                  are uploaded. Nothing is fabricated — each credential will be
                  added by the administrator with its document and details.
                </p>
                <Link
                  href="/contact"
                  className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink"
                >
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-emerald group-hover:text-emerald">
                    Request a credential
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

              <ul className="space-y-6">
                {[
                  {
                    icon: BadgeCheck,
                    title: "Verifiable details",
                    text: "Issuing institution, issue date and verification link for each certificate.",
                  },
                  {
                    icon: FileText,
                    title: "Document viewer",
                    text: "Preview a certificate image and open or download the PDF where permitted.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Kept accurate",
                    text: "Certificates can be added, updated or retired from the dashboard as they are earned.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-5">
                    <item.icon className="mt-1 h-5 w-5 shrink-0 text-gold" />
                    <div>
                      <p className="font-display text-lg text-ink">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </Container>
      </section>
    </>
  );
}
