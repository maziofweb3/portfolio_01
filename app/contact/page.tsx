import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import { X_HANDLE } from "@/lib/structured-data";
import ContactClient from "./contact-client";

export const dynamic = "force-dynamic";

const contactTitle = "Contact | Somtochukwu (maziofweb3), Lagos, Nigeria";
const contactDescription =
  "Get in touch with Somtochukwu Kelechi Onwuajuese (maziofweb3), a FullStack Web2 and Web3 developer based in Lagos, Nigeria.";

export const metadata: Metadata = {
  title: contactTitle,
  description: contactDescription,
  alternates: {
    canonical: absoluteUrl("/contact"),
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: absoluteUrl("/contact"),
    title: contactTitle,
    description: contactDescription,
    locale: "en_NG",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: contactTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: contactTitle,
    description: contactDescription,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ContactPage() {
  const contact = await getPublicSection("contact");
  return <ContactClient contact={contact} />;
}
