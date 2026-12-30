import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import { SITE_LOCATION, X_HANDLE } from "@/lib/structured-data";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

const homeTitle =
  "Somtochukwu (maziofweb3) | Web2 & Web3 Developer in Lagos, Nigeria";
const homeDescription =
  "Portfolio and blog of Somtochukwu Kelechi Onwuajuese (maziofweb3), a FullStack Web2 and Web3 developer based in Lagos, Nigeria. Building web apps, smart contracts and developer tools.";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: absoluteUrl("/"),
    title: homeTitle,
    description: homeDescription,
    locale: "en_NG",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: "Somtochukwu Kelechi Onwuajuese (maziofweb3)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: homeTitle,
    description: homeDescription,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function Home() {
  const [hero, contact, projectsContent, site] = await Promise.all([
    getPublicSection("hero"),
    getPublicSection("contact"),
    getPublicSection("projects"),
    getPublicSection("site"),
  ]);
  return (
    <HomeClient
      hero={hero}
      location={contact.location || SITE_LOCATION}
      projects={projectsContent.projects}
      site={site}
    />
  );
}
