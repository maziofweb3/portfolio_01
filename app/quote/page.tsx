import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import QuoteClient from "./quote-client";

export const dynamic = "force-dynamic";

const FALLBACK_TITLE =
  "Hire Cheap African Labour | Affordable African Developers & IT Talent";
const FALLBACK_DESCRIPTION =
  "Hire cheap African labour for remote IT projects: affordable African developers for AI automation, web apps, Web3, e-commerce, cloud, security and consulting. Clear USD estimates, no hidden fees.";

export async function generateMetadata(): Promise<Metadata> {
  const quote = await getPublicSection("quote");
  const title = quote.seoTitle || FALLBACK_TITLE;
  const description =
    quote.seoDescription || quote.description || FALLBACK_DESCRIPTION;

  return {
    title,
    description,
    keywords: quote.seoKeywords.length > 0 ? quote.seoKeywords : undefined,
    alternates: { canonical: absoluteUrl("/quote") },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/quote"),
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function QuotePage() {
  const quote = await getPublicSection("quote");
  const pageUrl = absoluteUrl("/quote");
  const currency = quote.currency || "USD";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": pageUrl,
        url: pageUrl,
        name: quote.seoTitle || quote.title,
        description: quote.seoDescription || quote.description,
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: absoluteUrl("/"),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Hire African IT talent",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Hire cheap African labour for remote IT projects",
        provider: {
          "@type": "Person",
          name: "Somtochukwu Kelechi Onwuajuese",
          url: absoluteUrl("/"),
        },
        areaServed: "Worldwide",
        serviceType:
          "Remote software development, AI automation, Web3, e-commerce and IT consulting",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Remote IT services from Africa",
          itemListElement: quote.services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              description: service.description || undefined,
            },
            priceCurrency: currency,
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: service.baseLow,
              maxPrice: service.baseHigh,
              priceCurrency: currency,
            },
          })),
        },
      },
      ...(quote.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: quote.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <QuoteClient quote={quote} />
    </>
  );
}
