import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import {
  SITE_LOCATION,
  X_HANDLE,
  buildProfilePageJsonLd,
  jsonLdString,
} from "@/lib/structured-data";
import AboutClient from "./about-client";

export const dynamic = "force-dynamic";

const aboutTitle =
  "About Somtochukwu Kelechi Onwuajuese | Web2 & Web3 Developer in Lagos, Nigeria";
const aboutDescription =
  "Learn about Somtochukwu Kelechi Onwuajuese (maziofweb3), a FullStack Web2 and Web3 developer based in Lagos, Nigeria, including skills, experience and education.";

export const metadata: Metadata = {
  title: aboutTitle,
  description: aboutDescription,
  alternates: {
    canonical: absoluteUrl("/about"),
  },
  openGraph: {
    type: "profile",
    siteName: SITE_NAME,
    url: absoluteUrl("/about"),
    title: aboutTitle,
    description: aboutDescription,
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
    title: aboutTitle,
    description: aboutDescription,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function AboutPage() {
  const [about, contact] = await Promise.all([
    getPublicSection("about"),
    getPublicSection("contact"),
  ]);
  const profileJsonLd = buildProfilePageJsonLd(about);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(profileJsonLd) }}
      />
      <AboutClient
        about={about}
        location={contact.location || SITE_LOCATION}
      />
    </>
  );
}
