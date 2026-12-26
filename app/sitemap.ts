import type { MetadataRoute } from "next";

import { getPublicSection, getSectionTimestamps } from "@/lib/db/content";
import { absoluteUrl, toIsoDate } from "@/lib/seo";
import type { ContentSection } from "@/lib/validation/content";

export const dynamic = "force-dynamic";

function latestDate(...values: Array<string | undefined>) {
  let latest: { value: string; time: number } | undefined;

  for (const value of values) {
    const iso = toIsoDate(value);
    if (!iso) continue;
    const time = new Date(iso).getTime();
    if (!latest || time > latest.time) {
      latest = { value: iso, time };
    }
  }

  return latest?.value;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blog, timestamps] = await Promise.all([
    getPublicSection("blog"),
    getSectionTimestamps(),
  ]);
  const posts = blog.posts.filter((post) => post.published !== false);

  const sectionDate = (...sections: ContentSection[]) =>
    latestDate(...sections.map((section) => timestamps[section]));

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: sectionDate("hero", "site"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/about"),
      lastModified: sectionDate("about"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/projects"),
      lastModified: sectionDate("projects"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: sectionDate("blog"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/contact"),
      lastModified: sectionDate("contact"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/quote"),
      lastModified: sectionDate("quote"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/tip_me"),
      lastModified: sectionDate("tip"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: toIsoDate(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
    images: post.coverImage?.url
      ? [absoluteUrl(post.coverImage.url)]
      : undefined,
  }));

  return [...staticPages, ...postPages];
}
