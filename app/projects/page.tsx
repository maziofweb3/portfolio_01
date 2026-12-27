import type { Metadata } from "next";

import { getPublicSection } from "@/lib/db/content";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo";
import { X_HANDLE } from "@/lib/structured-data";
import ProjectsClient from "./projects-client";

export const dynamic = "force-dynamic";

const projectsTitle = "Projects | Somtochukwu (maziofweb3)";
const projectsDescription =
  "Web2 and Web3 projects by Somtochukwu Kelechi Onwuajuese (maziofweb3), a FullStack developer based in Lagos, Nigeria.";

export const metadata: Metadata = {
  title: projectsTitle,
  description: projectsDescription,
  alternates: {
    canonical: absoluteUrl("/projects"),
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: absoluteUrl("/projects"),
    title: projectsTitle,
    description: projectsDescription,
    locale: "en_NG",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: projectsTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: projectsTitle,
    description: projectsDescription,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ProjectsPage() {
  const projects = await getPublicSection("projects");
  return <ProjectsClient content={projects} />;
}
