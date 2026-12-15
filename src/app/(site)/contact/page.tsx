import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { getProfile } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/ui/reveal";
import { ContactForm } from "@/components/contact/contact-form";
import { toWhatsApp } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const profile = await getProfile();
  const email = profile?.email ?? "mugishatito44@gmail.com";
  const whatsappDisplay = profile?.whatsapp ?? "079606362";
  const waHref = toWhatsApp(whatsappDisplay) ?? "https://wa.me/25079606362";
  const location = profile?.location ?? "Kirehe District, Rwanda";

  const methods = [
    {
      icon: Mail,
      label: "Email",
      value: email,
      href: `mailto:${email}`,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: whatsappDisplay,
      href: waHref,
      external: true,
    },
    {
      icon: MapPin,
      label: "Location",
      value: location,
      href: null,
    },
  ];

  return (
    <>
      <PageIntro
        eyebrow="Contact"
        title={
          <>
            Let&rsquo;s start
            <br className="hidden sm:block" /> a conversation.
          </>
        }
        description="Whether it is a leadership initiative, a creative collaboration, an opportunity or simply a question — I would be glad to hear from you."
      />

      <section className="bg-paper py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            {/* -------- Details -------- */}
            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-emerald">
                  <span className="h-px w-8 bg-emerald/50" />
                  Get in touch
                </p>
                <h2 className="mt-6 font-display text-3xl leading-tight text-ink">
                  Reach me directly.
                </h2>
              </Reveal>

              <Reveal delay={0.1} className="mt-10 space-y-3">
                {methods.map((method) => {
                  const content = (
                    <span className="flex items-start gap-5 border border-line bg-bone/40 p-6 transition-colors group-hover:border-emerald/50">
                      <method.icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
                      <span>
                        <span className="eyebrow block text-muted">
                          {method.label}
                        </span>
                        <span className="mt-2 block break-words text-[15px] font-medium text-ink">
                          {method.value}
                        </span>
                      </span>
                    </span>
                  );
                  return method.href ? (
                    <a
                      key={method.label}
                      href={method.href}
                      target={method.external ? "_blank" : undefined}
                      rel={method.external ? "noopener noreferrer" : undefined}
                      className="group block"
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={method.label} className="group block">
                      {content}
                    </div>
                  );
                })}
              </Reveal>

              <Reveal
                delay={0.16}
                className="mt-8 flex items-start gap-3 text-sm text-muted"
              >
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                I usually respond within a few days. For urgent matters,
                WhatsApp is the fastest route.
              </Reveal>
            </div>

            {/* -------- Form -------- */}
            <Reveal delay={0.12}>
              <div className="border border-line bg-bone/40 p-8 sm:p-10">
                <h2 className="font-display text-2xl text-ink">
                  Send a message
                </h2>
                <p className="mt-2 text-sm text-muted">
                  All fields are required.
                </p>
                <div className="mt-8">
                  <ContactForm />
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
