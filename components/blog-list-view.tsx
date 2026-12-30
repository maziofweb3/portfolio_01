"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Clock, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BlogContent } from "@/lib/validation/content";
import { useUiTheme } from "@/components/ui-theme-provider";
import {
  stripTerminalDecorators,
  trimShortPeriod,
} from "@/lib/ui-themes/registry";

type BlogPost = BlogContent["posts"][number];

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function BlogListView({
  title,
  description,
  posts,
}: {
  title: string;
  description: string;
  posts: BlogPost[];
}) {
  const { isEditorial } = useUiTheme();

  if (isEditorial) {
    const cleanTitle = stripTerminalDecorators(title) || "Writing";
    const cleanDesc = trimShortPeriod(stripTerminalDecorators(description));
    const leadIndex = posts.findIndex((p) => p.featured);
    const resolvedLeadIndex = leadIndex >= 0 ? leadIndex : 0;
    const leadPost = posts[resolvedLeadIndex];
    const restPosts = posts.filter((_, idx) => idx !== resolvedLeadIndex);

    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="editorial-enter space-y-12">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className="tabular-nums font-medium text-primary">
                  01
                </span>
                <span>Writing</span>
              </div>
              <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl">
                {cleanTitle}
              </h1>
              {cleanDesc && (
                <p className="text-base text-muted-foreground">{cleanDesc}</p>
              )}
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {posts.length} {posts.length === 1 ? "article" : "articles"}
            </p>
          </header>

          {posts.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-10 text-center space-y-3">
              <FileText
                className="mx-auto h-6 w-6 text-muted-foreground"
                strokeWidth={1.5}
              />
              <p className="text-sm text-muted-foreground">
                No published posts yet. Check back soon.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {leadPost && (
                <article className="grid items-center gap-6 rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 hover:border-foreground/20 dark:shadow-none sm:p-4 lg:grid-cols-12">
                  <Link
                    href={`/blog/${leadPost.slug}`}
                    className="block overflow-hidden rounded-lg border border-border bg-secondary lg:col-span-6"
                  >
                    {leadPost.coverImage?.url ? (
                      <div className="relative aspect-[16/10] w-full">
                        <Image
                          src={leadPost.coverImage.url}
                          alt={leadPost.coverImage.alt || leadPost.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 540px"
                          className="object-cover"
                          priority
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] w-full flex-col justify-between p-6 font-mono text-xs text-muted-foreground">
                        <span>{leadPost.category || "Article"}</span>
                        <span className="tabular-nums">
                          {leadPost.readTime || "Read"}
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-col gap-4 px-2 py-2 lg:col-span-6 lg:px-4">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span className="text-primary">
                        {leadPost.category || "Article"}
                      </span>
                      {leadPost.publishedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDate(leadPost.publishedAt)}
                          </span>
                        </>
                      )}
                      {leadPost.readTime && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {leadPost.readTime}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-2xl font-medium leading-snug tracking-tight text-foreground">
                        <Link
                          href={`/blog/${leadPost.slug}`}
                          className="transition-colors duration-150 hover:text-primary"
                        >
                          {leadPost.title}
                        </Link>
                      </h2>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {leadPost.excerpt}
                      </p>
                    </div>

                    {leadPost.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {leadPost.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 font-mono text-xs text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-1">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/blog/${leadPost.slug}`}>
                          Read article
                          <ArrowRight
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              )}

              {restPosts.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {restPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(31,27,22,0.05)] transition-colors duration-150 hover:border-foreground/20 dark:shadow-none"
                    >
                      <Link
                        href={`/blog/${post.slug}`}
                        className="block overflow-hidden rounded-lg border border-border bg-secondary"
                      >
                        {post.coverImage?.url ? (
                          <div className="relative aspect-[16/10] w-full">
                            <Image
                              src={post.coverImage.url}
                              alt={post.coverImage.alt || post.title}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-28 items-end justify-between p-4 font-mono text-xs text-muted-foreground">
                            <span>{post.category || "Article"}</span>
                            <span className="tabular-nums">
                              {post.readTime || "Read"}
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                          <span className="text-foreground/80">
                            {post.category || "Article"}
                          </span>
                          {post.publishedAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatDate(post.publishedAt)}
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="text-base font-medium leading-snug text-foreground">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="transition-colors duration-150 hover:text-primary"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {post.excerpt}
                        </p>

                        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                            <Clock
                              className="h-3.5 w-3.5"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                            {post.readTime || "Read"}
                          </span>
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-foreground transition-colors duration-150 hover:text-primary"
                          >
                            Read
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="space-y-12">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-mono font-bold uppercase glow-primary">
            [{title}]
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            &gt; {description}
          </p>
        </div>

        {posts.length === 0 ? (
          <Card className="mx-auto max-w-xl border-2 border-border bg-card">
            <CardContent className="p-8 text-center space-y-3">
              <FileText className="mx-auto h-8 w-8 text-primary" />
              <p className="font-mono text-sm text-muted-foreground">
                No published posts yet. Check back soon.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Card
                key={post.slug}
                className="h-full overflow-hidden border-2 border-border bg-card transition-all hover:border-primary hover:shadow-[0_0_18px_hsl(var(--primary)/0.18)]"
              >
                <Link href={`/blog/${post.slug}`} className="block">
                  {post.coverImage?.url ? (
                    <div className="relative h-44 w-full overflow-hidden border-b-2 border-border">
                      <Image
                        src={post.coverImage.url}
                        alt={post.coverImage.alt || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-24 items-center justify-between border-b-2 border-border bg-muted px-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      <span>&gt; {post.category || "Article"}</span>
                      <span>[{post.readTime || "Read"}]</span>
                    </div>
                  )}
                </Link>

                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <Badge variant="secondary">
                      {post.category || "Article"}
                    </Badge>
                    {post.featured && (
                      <Badge variant="default" className="text-[10px]">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition-colors hover:text-primary"
                    >
                      {post.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="line-clamp-3 text-sm leading-relaxed">
                    {post.excerpt}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {post.tags.slice(0, 5).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {post.publishedAt && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(post.publishedAt)}
                      </span>
                    )}
                    {post.readTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readTime}
                      </span>
                    )}
                  </div>
                </CardContent>

                <CardFooter>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/blog/${post.slug}`}>
                      Read article
                      <ArrowRight className="ml-2 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
