import type React from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { CustomCursor } from "@/components/custom-cursor";
import Footer from "@/components/footer";
import GridBackground from "@/components/grid-background";
import HideOnCms from "@/components/hide-on-cms";
import { Analytics } from "@vercel/analytics/react";
import Image from "next/image";
import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/seo";
import {
  PERSON_NAME,
  X_HANDLE,
  buildSiteJsonLd,
  jsonLdString,
} from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  authors: [{ name: PERSON_NAME, url: SITE_URL }],
  creator: PERSON_NAME,
  publisher: PERSON_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_NG",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const inter = Inter({ subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, hero, about, contact] = await Promise.all([
    getPublicSection("site"),
    getPublicSection("hero"),
    getPublicSection("about"),
    getPublicSection("contact"),
  ]);
  const backgroundImage = site.backgroundImage?.url || "/maziofw3b.webp";
  const siteJsonLd = buildSiteJsonLd(about, contact);

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} ${jetbrainsMono.variable}`}
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <HideOnCms>
            {/* Grid background lives at the root for public pages only. */}
            <GridBackground />

            {/* Aura background - desktop only */}
            <div
              className="hidden md:block fixed right-0 top-0 h-screen pointer-events-none z-0"
              style={{
                width: "37%",
                WebkitMaskImage:
                  "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0.1) 32.5%, transparent 70%)",
                maskImage:
                  "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0.1) 32.5%, transparent 70%)",
              }}
            >
              <Image
                src={backgroundImage}
                alt=""
                fill
                sizes="37vw"
                className="object-cover"
                style={{ filter: "saturate(1.3) brightness(0.85) blur(2px)" }}
                quality={75}
              />
            </div>
          </HideOnCms>

          <HideOnCms>
            <Navbar
              site={site}
              profileImage={hero.profileImage?.url || ""}
            />
          </HideOnCms>
          <CustomCursor />
          <main>{children}</main>
          <HideOnCms>
            <Footer site={site} contact={contact} />
          </HideOnCms>
          <Toaster />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
