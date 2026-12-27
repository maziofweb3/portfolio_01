import type { Metadata } from "next";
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

export default async function BlogPage() {
  const blog = await getPublicSection("blog");
  // Keep the order set in the CMS ("Move up" / "Move down" or drag & drop).
  const posts = blog.posts.filter((post) => post.published !== false);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="space-y-12">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-mono font-bold uppercase glow-primary">
            [{blog.title}]
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            &gt; {blog.description}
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
                    <Badge variant="secondary">{post.category || "Article"}</Badge>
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
