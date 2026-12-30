import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPostView } from "@/components/blog-post-view";
import { getPublicSection } from "@/lib/db/content";
import {
  BLOG_DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  absoluteUrl,
  toIsoDate,
} from "@/lib/seo";
import {
  PERSON_ID,
  PERSON_NAME,
  WEBSITE_ID,
  X_HANDLE,
} from "@/lib/structured-data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getPost(slug: string) {
  const blog = await getPublicSection("blog");
  return blog.posts.find(
    (post) => post.slug === slug && post.published !== false
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Post Not Found | Somtochukwu",
      robots: { index: false, follow: false },
    };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const coverImage = post.coverImage?.url || BLOG_DEFAULT_OG_IMAGE;
  const publishedTime = toIsoDate(post.publishedAt);

  return {
    title: post.seoTitle || `${post.title} | Somtochukwu`,
    description,
    keywords: post.tags,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/blog/${post.slug}`,
      siteName: SITE_NAME,
      type: "article",
      publishedTime,
      authors: post.author ? [post.author] : undefined,
      section: post.category || undefined,
      tags: post.tags,
      images: [
        {
          url: coverImage,
          alt: post.coverImage?.alt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      title,
      description,
      images: [coverImage],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const postUrl = absoluteUrl(`/blog/${post.slug}`);
  const coverImageUrl = absoluteUrl(
    post.coverImage?.url || BLOG_DEFAULT_OG_IMAGE
  );
  const publishedDate = toIsoDate(post.publishedAt);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt || undefined,
    image: [coverImageUrl],
    datePublished: publishedDate,
    dateModified: publishedDate,
    url: postUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    isPartOf: { "@id": WEBSITE_ID },
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: post.author || PERSON_NAME,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(DEFAULT_OG_IMAGE),
      },
    },
    articleSection: post.category || undefined,
    keywords: post.tags.length > 0 ? post.tags.join(", ") : undefined,
    inLanguage: "en",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <BlogPostView post={post} postUrl={postUrl} />
    </>
  );
}
