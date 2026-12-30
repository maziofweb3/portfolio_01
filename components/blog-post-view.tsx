"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock, User } from "lucide-react";

import BlogArticle from "@/components/blog-article";
import BlogShare from "@/components/blog-share";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BlogContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";

type BlogPost = BlogContent["posts"][number];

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

export function BlogPostView({
  post,
  postUrl,
}: {
  post: BlogPost;
  postUrl: string;
}) {
  const { isUnslopped } = useUiTheme();

  if (isUnslopped) {
    return (
      <div className="py-12 lg:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft
              className="h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            All articles
          </Link>

          <header className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="text-primary">{post.category || "Article"}</span>
              {post.featured && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Featured</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {post.excerpt}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3.5 font-mono text-xs text-muted-foreground">
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User
                    className="h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {post.author}
                </span>
              )}
              {post.publishedAt && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <CalendarDays
                    className="h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {formatDate(post.publishedAt)}
                </span>
              )}
              {post.readTime && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock
                    className="h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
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
            <div className="rounded-2xl border border-border bg-card p-2 shadow-[0_1px_2px_rgba(31,27,22,0.05)] dark:shadow-none">
              <div className="relative h-64 w-full overflow-hidden rounded-lg bg-secondary md:h-96">
                <Image
                  src={post.coverImage.url}
                  alt={post.coverImage.alt || post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          )}
        </div>

        <article className="my-10 w-full border-y border-border bg-card py-10 md:py-14">
          <BlogArticle
            content={post.content}
            showTableOfContents={post.showTableOfContents}
            showReadingProgress={post.showReadingProgress}
          />
        </article>

        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-secondary/50 px-2.5 py-1 font-mono text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="pt-2">
            <Button asChild variant="outline">
              <Link href="/blog">
                <ArrowLeft
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                Back to all articles
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-14">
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
