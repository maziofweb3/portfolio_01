import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
} from "lucide-react";

import BlogArticle from "@/components/blog-article";
import BlogShare from "@/components/blog-share";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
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
    <div className="py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="mx-auto max-w-4xl space-y-8 px-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            All articles
          </Link>
        </Button>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{post.category || "Article"}</Badge>
            {post.featured && <Badge variant="default">Featured</Badge>}
          </div>
          <h1 className="text-3xl md:text-5xl font-mono font-bold leading-tight glow-primary">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-lg text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 border-y-2 border-border py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {post.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-primary" />
                {post.author}
              </span>
            )}
            {post.publishedAt && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-primary" />
                {formatDate(post.publishedAt)}
              </span>
            )}
            {post.readTime && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {post.readTime}
              </span>
            )}
          </div>
          <BlogShare
            title={post.title}
            url={postUrl}
            xPostUrl={post.xPostUrl}
            quoteText={post.xQuoteText}
          />
        </header>

        {post.coverImage?.url && (
          <div className="relative h-64 md:h-96 w-full overflow-hidden border-2 border-border bg-card">
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt || post.title}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
              priority
            />
          </div>
        )}
      </div>

      <article className="my-10 w-full border-y-2 border-border bg-card py-8 md:py-12">
        <BlogArticle
          content={post.content}
          showTableOfContents={post.showTableOfContents}
          showReadingProgress={post.showReadingProgress}
        />
      </article>

      <div className="mx-auto max-w-4xl space-y-8 px-4">
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="pt-2">
          <Button asChild variant="outline">
            <Link href="/blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to all articles
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
