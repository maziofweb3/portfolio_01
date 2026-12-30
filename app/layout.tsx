import type React from "react";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import "./themes/editorial.css";
import "./themes/workbench.css";
import "./themes/print.css";
import { ThemeProvider } from "@/components/theme-provider";
import { UiThemeProvider } from "@/components/ui-theme-provider";
import { PublicThemeBackdrop } from "@/components/public-theme-backdrop";
import { PublicShell } from "@/components/public-shell";
import { Toaster } from "@/components/ui/sonner";
import HideOnCms from "@/components/hide-on-cms";
import { Analytics } from "@vercel/analytics/react";
import { getPublicSection } from "@/lib/db/content";
import {
  UI_THEME_COOKIE,
  UI_THEME_HEADER,
  isValidUiTheme,
  resolveUiTheme,
} from "@/lib/ui-themes/registry";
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

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
});
const ibmPlexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});
const newsreader = localFont({
  src: "./fonts/newsreader-latin.woff2",
  weight: "400 500",
  variable: "--font-display",
  display: "swap",
});
const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 700",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, hero, about, contact, cookieStore, headerStore] =
    await Promise.all([
      getPublicSection("site"),
      getPublicSection("hero"),
      getPublicSection("about"),
      getPublicSection("contact"),
      cookies(),
      headers(),
    ]);
  const backgroundImage = site.backgroundImage?.url || "/maziofw3b.webp";
  const siteJsonLd = buildSiteJsonLd(about, contact);
  const isCmsRequest = headerStore.get("x-is-cms") === "1";
  const defaultUiTheme = resolveUiTheme(site.defaultUiTheme);
  const requestedTheme =
    headerStore.get(UI_THEME_HEADER) ?? cookieStore.get(UI_THEME_COOKIE)?.value;
  const initialUiTheme =
    isValidUiTheme(requestedTheme) &&
    (isCmsRequest || site.enabledThemes.includes(requestedTheme))
      ? requestedTheme
      : defaultUiTheme;

  return (
    <html
      lang="en"
      data-ui-theme={initialUiTheme}
      suppressHydrationWarning
    >
      <body
        className={`${inter.className} ${ibmPlexSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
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
          <UiThemeProvider
            initialTheme={initialUiTheme}
            defaultTheme={defaultUiTheme}
            enabledThemes={site.enabledThemes}
            showThemeSwitcher={site.showThemeSwitcher}
          >
            <HideOnCms>
              <PublicThemeBackdrop
                backgroundImage={backgroundImage}
                showCustomPointer={site.showCustomPointer}
              />
            </HideOnCms>

            <PublicShell
              site={site}
              contact={contact}
              profileImage={hero.profileImage?.url || ""}
            >
              {children}
            </PublicShell>
            <Toaster />
          </UiThemeProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
