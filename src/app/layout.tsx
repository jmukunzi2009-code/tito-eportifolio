import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Space_Grotesk } from "next/font/google";
import { getSiteSettings } from "@/lib/queries";
import { DEFAULT_APPEARANCE, DEFAULT_SEO } from "@/lib/types";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

function safeUrl(value: string | null): URL | undefined {
  if (!value) return undefined;
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const seo = settings?.seo ?? DEFAULT_SEO;
  const appearance = settings?.appearance ?? DEFAULT_APPEARANCE;
  const metadataBase = safeUrl(seo.canonical_base_url);

  return {
    ...(metadataBase ? { metadataBase } : {}),
    title: { default: seo.default_title, template: seo.title_template },
    description: seo.meta_description,
    keywords: [
      appearance.logo_text,
      "Rwanda",
      "student portfolio",
      "leadership",
      "volleyball",
      "community service",
      "photography",
      "videography",
    ],
    authors: [{ name: appearance.logo_text }],
    openGraph: {
      title: seo.default_title,
      description: seo.social_description,
      type: "website",
      ...(seo.og_image_url ? { images: [{ url: seo.og_image_url }] } : {}),
    },
    robots: { index: seo.indexable, follow: seo.indexable },
    icons: {
      icon: appearance.favicon_url ?? "/favicon.svg",
      shortcut: appearance.favicon_url ?? "/favicon.svg",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${playfair.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("portfolio-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
