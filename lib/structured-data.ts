import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { AboutContent, ContactContent } from "@/lib/validation/content";

export const PERSON_NAME = "Somtochukwu Kelechi Onwuajuese";
export const PERSON_ALTERNATE_NAMES = ["maziofweb3", "MaziOfWeb3"];
export const PERSON_JOB_TITLE = "FullStack Web2 & Web3 Developer";
export const SITE_LOCATION = "Lagos, Nigeria";
export const X_HANDLE = "@tweetSomto";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const PROFILE_URL_BLOCKLIST = [/wa\.link/i, /wa\.me/i, /whatsapp/i];

function postalAddress(location: string) {
  const locality = /lagos/i.test(location) ? "Lagos" : location;
  const address: Record<string, string> = {
    "@type": "PostalAddress",
    addressLocality: locality,
  };
  if (/nigeria/i.test(location)) {
    address.addressCountry = "NG";
  }
  return address;
}

export function buildPersonJsonLd(
  about: AboutContent,
  contact: ContactContent
) {
  const location = contact.location || SITE_LOCATION;
  const sameAs = contact.socialLinks
    .map((link) => link.url)
    .filter(
      (url) =>
        Boolean(url) &&
        !PROFILE_URL_BLOCKLIST.some((pattern) => pattern.test(url))
    );

  const alumni = Array.from(
    new Set(
      about.education
        .map((item) => item.institution.trim())
        .filter(Boolean)
    )
  ).map((name) => ({
    "@type": "EducationalOrganization",
    name,
  }));

  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    alternateName: PERSON_ALTERNATE_NAMES,
    url: SITE_URL,
    image: absoluteUrl(about.profileImage?.url || "/maziofweb3.webp"),
    jobTitle: PERSON_JOB_TITLE,
    description:
      about.bio ||
      "FullStack Web2 and Web3 developer based in Lagos, Nigeria.",
    address: postalAddress(location),
    homeLocation: {
      "@type": "Place",
      name: location,
      address: postalAddress(location),
    },
    sameAs,
    knowsAbout: about.skills,
    ...(alumni.length > 0 ? { alumniOf: alumni } : {}),
  };
}

export function buildSiteJsonLd(
  about: AboutContent,
  contact: ContactContent
) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildPersonJsonLd(about, contact),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        alternateName: PERSON_ALTERNATE_NAMES,
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
        about: { "@id": PERSON_ID },
      },
    ],
  };
}

export function buildProfilePageJsonLd(about: AboutContent) {
  const pageUrl = absoluteUrl("/about");
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${pageUrl}#profile`,
    url: pageUrl,
    name: `About ${PERSON_NAME}`,
    description: about.bio || undefined,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
    mainEntity: { "@id": PERSON_ID },
    inLanguage: "en",
  };
}

export function jsonLdString(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
