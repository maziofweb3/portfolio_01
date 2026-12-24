import type { MetadataRoute } from "next";

import { getPublicSection } from "@/lib/db/content";
import { absoluteUrl, toIsoDate } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blog = await getPublicSection("blog");
  const posts = blog.posts.filter((post) => post.published !== false);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/projects"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/blog"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/contact"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/quote"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/tip_me"),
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
