import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import QuoteClient from "./quote-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Get a Project Estimate | ${SITE_NAME}`,
  description:
    "Build a transparent USD estimate for a landing page, Web3 dApp, AI automation or backend build, then send the scope for a tailored quote.",
  alternates: { canonical: absoluteUrl("/quote") },
  openGraph: {
    title: `Get a Project Estimate | ${SITE_NAME}`,
    description:
      "Transparent USD ranges for websites, dApps, automation and backend work. No upfront payment.",
    url: absoluteUrl("/quote"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Get a Project Estimate | ${SITE_NAME}`,
    description:
      "Transparent USD ranges for websites, dApps, automation and backend work.",
  },
};

export default async function QuotePage() {
  const quote = await getPublicSection("quote");
  return <QuoteClient quote={quote} />;
}
