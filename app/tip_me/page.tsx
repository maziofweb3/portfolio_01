import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import { X_HANDLE } from "@/lib/structured-data";
import TipMeWrapper from "./tip-me-wrapper";

export const dynamic = "force-dynamic";

const tipTitle = "Tip Me | Somtochukwu (maziofweb3)";
const tipDescription =
  "Support the work of Somtochukwu Kelechi Onwuajuese (maziofweb3), a Web2 and Web3 developer based in Lagos, Nigeria.";

export const metadata: Metadata = {
  title: tipTitle,
  description: tipDescription,
  alternates: {
    canonical: absoluteUrl("/tip_me"),
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: absoluteUrl("/tip_me"),
    title: tipTitle,
    description: tipDescription,
    locale: "en_NG",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: tipTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: tipTitle,
    description: tipDescription,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function TipMePage() {
  const tip = await getPublicSection("tip");
  return <TipMeWrapper tip={tip} />;
}
