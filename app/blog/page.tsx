import type { Metadata } from "next";

import { BlogListView } from "@/components/blog-list-view";
import { getPublicSection } from "@/lib/db/content";
import { BLOG_DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/seo";
import { X_HANDLE } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

const blogDescription =
  "Tutorials and notes on Web3, software engineering, OpenCode, AI tooling, and developer workflows.";

export const metadata: Metadata = {
  title: "Blog | Somtochukwu",
  description: blogDescription,
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/blog",
    title: "Blog | Somtochukwu",
    description: blogDescription,
    images: [
      {
        url: BLOG_DEFAULT_OG_IMAGE,
        alt: "Somtochukwu Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: "Blog | Somtochukwu",
    description: blogDescription,
    images: [BLOG_DEFAULT_OG_IMAGE],
  },
};

export default async function BlogPage() {
  const blog = await getPublicSection("blog");
  // Keep the order set in the CMS ("Move up" / "Move down" or drag & drop).
  const posts = blog.posts.filter((post) => post.published !== false);

  return (
    <BlogListView
      title={blog.title}
      description={blog.description}
      posts={posts}
    />
  );
}
