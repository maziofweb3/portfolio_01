import "server-only";

import { z } from "zod";

import { getMergedSection, upsertSection } from "@/lib/db/content";
import { absoluteUrl } from "@/lib/seo";
import {
  CONTENT_SECTIONS,
  blogContentSchema,
  contentSchemas,
  type BlogContent,
  type BlogPost,
  type ContentSection,
  type SectionContentMap,
  type TrashedBlogPost,
} from "@/lib/validation/content";
import {
  type VerifiedMcpToken,
  tokenHasScope,
} from "@/lib/mcp/tokens";
import { isPublicMcpSection } from "@/lib/mcp/catalog";

export type ToolResult = {
  data: unknown;
  summary: string;
};

type JsonObject = Record<string, unknown>;
type McpAuth = VerifiedMcpToken | null;

const sectionSchema = z.enum(CONTENT_SECTIONS);

const coverImageInput = z
  .object({
    url: z.string().min(1),
    alt: z.string().optional(),
    type: z.enum(["image", "video", "document"]).optional(),
    filename: z.string().optional(),
  })
  .strict();

const postFields = {
  title: z.string().trim().min(1).optional(),
  excerpt: z.string().optional(),
  content: z.string().optional(),
  coverImage: coverImageInput.optional(),
  media: z.array(coverImageInput).optional(),
  tags: z.array(z.string()).optional(),
  category: z.string().optional(),
  author: z.string().optional(),
  publishedAt: z.string().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  readTime: z.string().optional(),
  showTableOfContents: z.boolean().optional(),
  showReadingProgress: z.boolean().optional(),
  xPostUrl: z.string().optional(),
  xQuoteText: z.string().optional(),
};

const createBlogPostSchema = z
  .object({
    ...postFields,
    title: z.string().trim().min(1),
    slug: z.string().optional(),
    content: z.string().min(1),
  })
  .strict();

const updateBlogPostSchema = z
  .object({
    slug: z.string().trim().min(1),
    newSlug: z.string().optional(),
    ...postFields,
    coverImage: coverImageInput.nullable().optional(),
  })
  .strict();

const emptySchema = z.object({}).strict();

function formatZodError(error: z.ZodError) {
  return error.issues
    .map((issue) => {
      const path = issue.path.join(".");
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("; ");
}

function parseArgs<T>(schema: z.ZodType<T>, args: unknown): T {
  const parsed = schema.safeParse(args ?? {});
  if (!parsed.success) {
    throw new Error(`Invalid arguments — ${formatZodError(parsed.error)}`);
  }
  return parsed.data;
}

function normalizeSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function estimateReadTime(content: string) {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/[#>*_\-|]/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

function postSummary(post: BlogPost, options?: { trashed?: boolean }) {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    tags: post.tags,
    author: post.author,
    published: post.published,
    featured: post.featured,
    publishedAt: post.publishedAt,
    readTime: post.readTime,
    xPostUrl: post.xPostUrl,
    xQuoteText: post.xQuoteText,
    mediaCount: post.media.length,
    hasCover: Boolean(post.coverImage),
    url: post.published ? absoluteUrl(`/blog/${post.slug}`) : null,
    ...(options?.trashed
      ? { trashed: true }
      : {}),
  };
}

async function readBlog(): Promise<BlogContent> {
  return getMergedSection("blog");
}

async function saveBlog(blog: BlogContent) {
  const parsed = blogContentSchema.safeParse(blog);
  if (!parsed.success) {
    throw new Error(`Blog validation failed — ${formatZodError(parsed.error)}`);
  }
  await upsertSection("blog", parsed.data);
  return parsed.data;
}

function assertSlugAvailable(
  blog: BlogContent,
  slug: string,
  options?: { ignoreActiveSlug?: string; ignoreTrashSlug?: string }
) {
  const inActive = blog.posts.some(
    (post) => post.slug === slug && post.slug !== options?.ignoreActiveSlug
  );
  const inTrash = blog.trash.some(
    (post) => post.slug === slug && post.slug !== options?.ignoreTrashSlug
  );
  if (inActive || inTrash) {
    throw new Error(
      `Slug "${slug}" is already used by another post${inTrash ? " in the trash" : ""}. Choose a different slug.`
    );
  }
}

function requireAuthenticated(token: McpAuth, action: string): VerifiedMcpToken {
  if (!token) {
    throw new Error(
      `Authentication required to ${action}. Create a token in /cms/mcp and send it as Authorization: Bearer <token>.`
    );
  }
  return token;
}

function summarizeSection(
  section: ContentSection,
  content: unknown,
  options?: { publicOnly?: boolean }
) {
  if (section === "blog") {
    const blog = content as BlogContent;
    if (options?.publicOnly) {
      const publishedPosts = blog.posts.filter((post) => post.published);
      return {
        section,
        title: blog.title,
        description: blog.description,
        posts: publishedPosts.length,
        recentPosts: publishedPosts.slice(0, 8).map((post) => ({
          slug: post.slug,
          title: post.title,
        })),
        visibility: "public",
      };
    }
    return {
      section,
      title: blog.title,
      description: blog.description,
      posts: blog.posts.length,
      published: blog.posts.filter((post) => post.published).length,
      drafts: blog.posts.filter((post) => !post.published).length,
      trash: blog.trash.length,
      recentPosts: blog.posts.slice(0, 8).map((post) => ({
        slug: post.slug,
        title: post.title,
        published: post.published,
      })),
    };
  }
  if (section === "projects") {
    const projects = content as SectionContentMap["projects"];
    return {
      section,
      title: projects.title,
      description: projects.description,
      projects: projects.projects.length,
      projectTitles: projects.projects.slice(0, 8).map((p) => p.title),
    };
  }
  if (section === "hero") {
    const hero = content as SectionContentMap["hero"];
    return {
      section,
      title: hero.title,
      subtitle: `${hero.subtitle} ${hero.subtitleSuffix}`.trim(),
      description: hero.description,
      ctas: hero.ctas.length,
      techStack: hero.techStack.length,
      typeAnimationWords: hero.typeAnimationSequence.length,
    };
  }
  if (section === "about") {
    const about = content as SectionContentMap["about"];
    return {
      section,
      title: about.title,
      description: about.description,
      skills: about.skills.length,
      experience: about.experience.length,
      education: about.education.length,
    };
  }
  if (section === "contact") {
    const contact = content as SectionContentMap["contact"];
    return {
      section,
      title: contact.title,
      description: contact.description,
      email: contact.email,
      socialLinks: contact.socialLinks.length,
    };
  }
  if (section === "site") {
    const site = content as SectionContentMap["site"];
    return {
      section,
      brandName: site.brandName,
      navItems: site.navItems.map((item) => `${item.name} → ${item.path}`),
      footerText: site.footerText,
    };
  }
  if (section === "tip") {
    const tip = content as SectionContentMap["tip"];
    return {
      section,
      title: tip.title,
      nestugeEnabled: tip.nestugeEnabled,
      nestugeUrlConfigured: Boolean(tip.nestugeUrl),
      showCrypto: tip.showCrypto,
      acceptedTokens: tip.acceptedTokens,
    };
  }
  const quote = content as SectionContentMap["quote"];
  return {
    section,
    title: quote.title,
    seoTitle: quote.seoTitle,
    currency: quote.currency,
    services: quote.services.map((service) => ({
      id: service.id,
      name: service.name,
      baseLow: service.baseLow,
      baseHigh: service.baseHigh,
      tiers: service.options.length,
      addOns: service.addOns.length,
      nestugeUrlConfigured: Boolean(service.nestugeUrl),
    })),
    faqs: quote.faqs.length,
  };
}

function toPublicBlog(blog: BlogContent): BlogContent {
  return {
    ...blog,
    posts: blog.posts.filter((post) => post.published),
    trash: [],
  };
}

function canReadSection(token: McpAuth, section: ContentSection) {
  if (!token) return isPublicMcpSection(section);
  if (section === "blog") return tokenHasScope(token, "blog:read");
  return tokenHasScope(token, "cms:read");
}

function requireSectionReadAccess(token: McpAuth, section: ContentSection) {
  if (canReadSection(token, section)) return;
  if (!token) {
    throw new Error("This section is not publicly readable through MCP.");
  }
  if (section === "blog") {
    throw new Error(
      "This token needs the blog:read scope to read the blog section."
    );
  }
  throw new Error("This token needs the cms:read scope to read CMS sections.");
}

async function getCmsOverview(token: McpAuth) {
  const publicOnly = !token;
  const readableSections = CONTENT_SECTIONS.filter((section) =>
    canReadSection(token, section)
  );
  const entries = await Promise.all(
    readableSections.map(async (section) => {
      const content = await getMergedSection(section);
      return summarizeSection(section, content, { publicOnly });
    })
  );

  let guidance: Record<string, string>;
  if (!token) {
    guidance = {
      publicReading:
        "No token was supplied, so this MCP connection is read-only and limited to public page content and published blog posts. Use get_section or get_blog_post to read content.",
      writing:
        "Writing blog posts and editing CMS content requires an authenticated Bearer token from /cms/mcp.",
    };
  } else {
    guidance = {};
    const canWriteBlog = tokenHasScope(token, "blog:write");
    const canWriteCms = tokenHasScope(token, "cms:write");
    if (canWriteBlog) {
      guidance.writingBlogs =
        "Use list_blogs → get_blog_post → create_blog_post/update_blog_post. Markdown content is saved directly into the CMS.";
      guidance.publishing =
        "published=false saves a draft; set published=true to go live. Trashed posts can be restored with restore_blog_post.";
    }
    if (canWriteCms) {
      guidance.editingPages =
        "Call get_section to inspect exact fields, then update_section with mode=merge to change only the fields you pass.";
    }
    if (canWriteBlog || canWriteCms) {
      guidance.media =
        "Cover/media fields accept { url, alt?, type?, filename? }. Upload files through the CMS media library or pass existing public URLs.";
    }
    if (Object.keys(guidance).length === 0) {
      guidance.reading =
        "This token has read-only scopes. Use get_section, list_blogs or get_blog_post to read content allowed by its scopes.";
    }
  }

  return {
    site: {
      name: "Somtochukwu portfolio & blog",
      url: absoluteUrl("/"),
      blogUrl: absoluteUrl("/blog"),
      quoteUrl: absoluteUrl("/quote"),
      tipUrl: absoluteUrl("/tip_me"),
      mcpEndpoint: absoluteUrl("/api/mcp"),
    },
    sections: entries,
    availableSectionIds: readableSections,
    access: publicOnly ? "public-read-only" : "authenticated",
    guidance,
  };
}

async function getSectionContent(
  section: ContentSection,
  options?: { publicOnly?: boolean }
) {
  if (options?.publicOnly && !isPublicMcpSection(section)) {
    throw new Error("This section is not publicly readable through MCP.");
  }
  switch (section) {
    case "hero":
      return getMergedSection("hero");
    case "about":
      return getMergedSection("about");
    case "contact":
      return getMergedSection("contact");
    case "projects":
      return getMergedSection("projects");
    case "blog": {
      const blog = await getMergedSection("blog");
      return options?.publicOnly ? toPublicBlog(blog) : blog;
    }
    case "site":
      return getMergedSection("site");
    case "tip":
      return getMergedSection("tip");
    case "quote":
      return getMergedSection("quote");
  }
}

async function updateSection(
  token: McpAuth,
  args: unknown
): Promise<ToolResult> {
  const verifiedToken = requireAuthenticated(token, "edit CMS sections");
  const parsed = parseArgs(
    z
      .object({
        section: sectionSchema,
        mode: z.enum(["merge", "replace"]).default("merge"),
        content: z.record(z.unknown()),
      })
      .strict(),
    args
  );

  if (parsed.section === "blog") {
    if (!tokenHasScope(verifiedToken, "blog:write")) {
      throw new Error(
        "This token needs the blog:write scope to edit the blog section."
      );
    }
  } else if (!tokenHasScope(verifiedToken, "cms:write")) {
    throw new Error(
      "This token needs the cms:write scope to edit CMS sections."
    );
  }

  let candidate: unknown;
  if (parsed.mode === "merge") {
    const current = await getSectionContent(parsed.section);
    candidate = { ...(current as JsonObject), ...parsed.content };
  } else {
    candidate = parsed.content;
  }

  const schema = contentSchemas[parsed.section];
  const validated = schema.safeParse(candidate);
  if (!validated.success) {
    throw new Error(
      `Invalid ${parsed.section} content — ${formatZodError(validated.error)}`
    );
  }

  await upsertSection(parsed.section, validated.data);
  return {
    data: {
      section: parsed.section,
      mode: parsed.mode,
      updated: true,
      summary: summarizeSection(parsed.section, validated.data),
    },
    summary: `Updated CMS section "${parsed.section}" (${parsed.mode}).`,
  };
}

export async function executeMcpTool(
  name: string,
  rawArgs: unknown,
  token: McpAuth
): Promise<ToolResult> {
  const args = rawArgs ?? {};
  const publicOnly = !token;

  switch (name) {
    case "get_cms_overview": {
      parseArgs(emptySchema, args);
      const data = await getCmsOverview(token);
      return {
        data,
        summary: publicOnly
          ? "Returned public portfolio overview and section summaries."
          : "Returned portfolio CMS overview and section summaries.",
      };
    }

    case "list_sections": {
      parseArgs(emptySchema, args);
      const readableSections = CONTENT_SECTIONS.filter((section) =>
        canReadSection(token, section)
      );
      const sections = await Promise.all(
        readableSections.map(async (section) =>
          summarizeSection(section, await getMergedSection(section), {
            publicOnly,
          })
        )
      );
      return {
        data: { sections },
        summary: `Listed ${sections.length} accessible CMS section(s).`,
      };
    }

    case "get_section": {
      const input = parseArgs(
        z.object({ section: sectionSchema }).strict(),
        args
      );
      requireSectionReadAccess(token, input.section);
      const content = await getSectionContent(input.section, { publicOnly });
      return {
        data: { section: input.section, content },
        summary: publicOnly
          ? `Returned public content for section "${input.section}" (published content only).`
          : `Returned CMS section "${input.section}".`,
      };
    }

    case "update_section":
      return updateSection(token, args);

    case "list_blogs": {
      const input = parseArgs(
        z
          .object({
            status: z
              .enum(["all", "published", "draft", "trash"])
              .default("all"),
            query: z.string().optional(),
          })
          .strict(),
        args
      );
      if (publicOnly && (input.status === "draft" || input.status === "trash")) {
        throw new Error(
          `Authentication required to list ${input.status} posts. Create a token in /cms/mcp and send it as Authorization: Bearer <token>.`
        );
      }
      const blog = await readBlog();
      const query = input.query?.trim().toLowerCase();
      const matches = (post: BlogPost) => {
        if (!query) return true;
        const haystack = [
          post.title,
          post.slug,
          post.excerpt,
          post.category,
          ...post.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      };
      const activePosts = blog.posts.filter((post) => {
        if (!matches(post)) return false;
        if (publicOnly) return post.published;
        if (input.status === "published") return post.published;
        if (input.status === "draft") return !post.published;
        return true;
      });
      const trashPosts =
        !publicOnly && (input.status === "all" || input.status === "trash")
          ? blog.trash.filter(matches)
          : [];
      const total = publicOnly
        ? blog.posts.filter((post) => post.published).length
        : blog.posts.length;
      const totalTrash = publicOnly ? 0 : blog.trash.length;
      return {
        data: {
          total,
          totalTrash,
          count: activePosts.length + trashPosts.length,
          posts: [
            ...activePosts.map((post) => postSummary(post)),
            ...trashPosts.map((post) =>
              postSummary(post, { trashed: true })
            ),
          ],
        },
        summary: publicOnly
          ? `Found ${activePosts.length} published post(s).`
          : `Found ${activePosts.length} active post(s) and ${trashPosts.length} trashed post(s).`,
      };
    }

    case "get_blog_post": {
      const input = parseArgs(
        z.object({ slug: z.string().trim().min(1) }).strict(),
        args
      );
      const blog = await readBlog();
      if (publicOnly) {
        const post = blog.posts.find(
          (entry) => entry.slug === input.slug && entry.published
        );
        if (!post) {
          throw new Error(
            `No published blog post found with slug "${input.slug}". Use list_blogs to see available published posts.`
          );
        }
        return {
          data: {
            ...post,
            status: "published",
            trashed: false,
            url: absoluteUrl(`/blog/${post.slug}`),
          },
          summary: `Returned published blog post "${post.title}".`,
        };
      }
      const active = blog.posts.find((post) => post.slug === input.slug);
      const trashed = blog.trash.find((post) => post.slug === input.slug);
      const post = active || trashed;
      if (!post) {
        throw new Error(
          `No blog post found with slug "${input.slug}". Use list_blogs to see available slugs.`
        );
      }
      const isTrashed = !active && Boolean(trashed);
      return {
        data: {
          ...post,
          status: isTrashed ? "trash" : post.published ? "published" : "draft",
          trashed: isTrashed,
          url: !isTrashed && post.published ? absoluteUrl(`/blog/${post.slug}`) : null,
        },
        summary: `Returned blog post "${post.title}".`,
      };
    }

    case "create_blog_post": {
      const verifiedToken = requireAuthenticated(token, "create blog posts");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(createBlogPostSchema, args);
      const blog = await readBlog();
      const slug = normalizeSlug(input.slug || input.title);
      if (!slug) {
        throw new Error("Could not generate a slug. Pass a slug explicitly.");
      }
      assertSlugAvailable(blog, slug);

      const { slug: _providedSlug, ...fields } = input;
      void _providedSlug;
      const newPost = {
        ...fields,
        slug,
        publishedAt: input.publishedAt || todayIsoDate(),
        readTime: input.readTime || estimateReadTime(input.content),
      };

      const candidate = { ...blog, posts: [...blog.posts, newPost] };
      const parsed = blogContentSchema.safeParse(candidate);
      if (!parsed.success) {
        throw new Error(`Invalid blog post — ${formatZodError(parsed.error)}`);
      }
      const saved = await saveBlog(parsed.data);
      const post = saved.posts[saved.posts.length - 1];
      return {
        data: postSummary(post),
        summary: `Created blog post "${post.title}" (${post.published ? "published" : "draft"}) at slug "${post.slug}".`,
      };
    }

    case "update_blog_post": {
      const verifiedToken = requireAuthenticated(token, "update blog posts");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(updateBlogPostSchema, args);
      const blog = await readBlog();
      const index = blog.posts.findIndex((post) => post.slug === input.slug);
      if (index < 0) {
        const inTrash = blog.trash.some((post) => post.slug === input.slug);
        throw new Error(
          inTrash
            ? `Post "${input.slug}" is in the trash. Restore it first before editing.`
            : `No active blog post found with slug "${input.slug}".`
        );
      }
      const existing = blog.posts[index];
      const {
        slug: _oldSlug,
        newSlug,
        coverImage,
        ...fields
      } = input;
      void _oldSlug;
      const definedFields = Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined)
      );

      let nextSlug = existing.slug;
      if (newSlug !== undefined) {
        const normalized = normalizeSlug(newSlug);
        if (!normalized) {
          throw new Error("newSlug cannot be empty after normalisation.");
        }
        if (normalized !== existing.slug) {
          assertSlugAvailable(blog, normalized, {
            ignoreActiveSlug: existing.slug,
          });
        }
        nextSlug = normalized;
      }

      const updated = {
        ...existing,
        ...definedFields,
        slug: nextSlug,
      } as Record<string, unknown>;
      if (coverImage === null) {
        delete updated.coverImage;
      } else if (coverImage !== undefined) {
        updated.coverImage = coverImage;
      }

      const posts = blog.posts.map((post, i) =>
        i === index ? updated : post
      );
      const parsed = blogContentSchema.safeParse({ ...blog, posts });
      if (!parsed.success) {
        throw new Error(`Invalid blog post update — ${formatZodError(parsed.error)}`);
      }
      const saved = await saveBlog(parsed.data);
      const post = saved.posts[index];
      return {
        data: postSummary(post),
        summary: `Updated blog post "${post.title}" (${post.published ? "published" : "draft"}).`,
      };
    }

    case "delete_blog_post": {
      const verifiedToken = requireAuthenticated(token, "delete blog posts");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(
        z
          .object({
            slug: z.string().trim().min(1),
            permanent: z.boolean().default(false),
          })
          .strict(),
        args
      );
      const blog = await readBlog();
      const activeIndex = blog.posts.findIndex(
        (post) => post.slug === input.slug
      );
      const trashIndex = blog.trash.findIndex(
        (post) => post.slug === input.slug
      );

      if (activeIndex < 0 && trashIndex < 0) {
        throw new Error(`No blog post found with slug "${input.slug}".`);
      }

      if (input.permanent) {
        const posts = blog.posts.filter((post) => post.slug !== input.slug);
        const trash = blog.trash.filter((post) => post.slug !== input.slug);
        await saveBlog({ ...blog, posts, trash });
        return {
          data: {
            slug: input.slug,
            deleted: "permanent",
            posts: posts.length,
            trash: trash.length,
          },
          summary: `Permanently deleted blog post "${input.slug}".`,
        };
      }

      if (activeIndex < 0) {
        return {
          data: {
            slug: input.slug,
            deleted: "already_trashed",
            posts: blog.posts.length,
            trash: blog.trash.length,
          },
          summary: `Blog post "${input.slug}" is already in the trash.`,
        };
      }

      const [removed] = blog.posts.splice(activeIndex, 1);
      const trashed: TrashedBlogPost = {
        ...removed,
        deletedAt: new Date().toISOString(),
        originalIndex: activeIndex,
      };
      const saved = await saveBlog({
        ...blog,
        posts: blog.posts,
        trash: [trashed, ...blog.trash],
      });
      return {
        data: {
          slug: input.slug,
          deleted: "trash",
          posts: saved.posts.length,
          trash: saved.trash.length,
        },
        summary: `Moved blog post "${input.slug}" to the CMS trash.`,
      };
    }

    case "restore_blog_post": {
      const verifiedToken = requireAuthenticated(token, "restore blog posts");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(
        z.object({ slug: z.string().trim().min(1) }).strict(),
        args
      );
      const blog = await readBlog();
      const trashIndex = blog.trash.findIndex(
        (post) => post.slug === input.slug
      );
      if (trashIndex < 0) {
        throw new Error(`No trashed blog post found with slug "${input.slug}".`);
      }
      if (blog.posts.some((post) => post.slug === input.slug)) {
        throw new Error(
          `An active post already uses slug "${input.slug}". Rename one before restoring.`
        );
      }
      const [restored] = blog.trash.splice(trashIndex, 1);
      const {
        deletedAt: _deletedAt,
        originalIndex,
        ...post
      } = restored;
      void _deletedAt;
      const index =
        originalIndex >= 0 && originalIndex <= blog.posts.length
          ? originalIndex
          : blog.posts.length;
      const posts = [...blog.posts];
      posts.splice(index, 0, post);
      const saved = await saveBlog({
        ...blog,
        posts,
        trash: blog.trash,
      });
      const savedPost = saved.posts[index];
      return {
        data: postSummary(savedPost),
        summary: `Restored blog post "${input.slug}" from the trash.`,
      };
    }

    case "reorder_blog_posts": {
      const verifiedToken = requireAuthenticated(token, "reorder blog posts");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(
        z
          .object({ orderedSlugs: z.array(z.string().min(1)) })
          .strict(),
        args
      );
      const blog = await readBlog();
      const currentSlugs = blog.posts.map((post) => post.slug);
      const uniqueRequested = new Set(input.orderedSlugs);
      if (uniqueRequested.size !== input.orderedSlugs.length) {
        throw new Error("orderedSlugs contains duplicates.");
      }
      if (
        input.orderedSlugs.length !== currentSlugs.length ||
        currentSlugs.some((slug) => !uniqueRequested.has(slug))
      ) {
        throw new Error(
          `orderedSlugs must contain every active slug exactly once. Current slugs: ${currentSlugs.join(", ")}`
        );
      }
      const bySlug = new Map(blog.posts.map((post) => [post.slug, post]));
      const posts = input.orderedSlugs.map((slug) => bySlug.get(slug)!);
      await saveBlog({ ...blog, posts });
      return {
        data: { order: input.orderedSlugs },
        summary: `Reordered ${posts.length} blog posts.`,
      };
    }

    case "update_blog_page": {
      const verifiedToken = requireAuthenticated(token, "update the blog page");
      if (!tokenHasScope(verifiedToken, "blog:write")) {
        throw new Error("This token needs the blog:write scope.");
      }
      const input = parseArgs(
        z
          .object({
            title: z.string().trim().min(1).optional(),
            description: z.string().optional(),
          })
          .strict(),
        args
      );
      if (input.title === undefined && input.description === undefined) {
        throw new Error("Provide title and/or description to update.");
      }
      const blog = await readBlog();
      const saved = await saveBlog({
        ...blog,
        title: input.title ?? blog.title,
        description: input.description ?? blog.description,
      });
      return {
        data: { title: saved.title, description: saved.description },
        summary: "Updated blog page heading/description.",
      };
    }

    default:
      throw new Error(`Unknown tool "${name}". Call tools/list to see available tools.`);
  }
}

export async function listMcpResources(token: McpAuth) {
  const canReadBlog = canReadSection(token, "blog");
  const blog = canReadBlog ? await readBlog() : null;
  const visibleBlogPosts = blog
    ? token
      ? blog.posts
      : blog.posts.filter((post) => post.published)
    : [];
  const sections = CONTENT_SECTIONS.filter((section) =>
    canReadSection(token, section)
  ).map((section) => ({
    uri: `portfolio://cms/section/${section}`,
    name: `CMS section: ${section}`,
    description:
      section === "blog"
        ? token
          ? "Blog page settings, posts and trash."
          : "Blog page settings and published posts."
        : `Merged CMS content for the ${section} section.`,
    mimeType: "application/json",
  }));
  const posts = visibleBlogPosts.map((post) => ({
    uri: `portfolio://blog/${post.slug}`,
    name: post.title,
    description: `${post.published ? "Published" : "Draft"} blog post — ${post.excerpt || post.slug}`,
    mimeType: "text/markdown",
  }));
  return [...sections, ...posts];
}

export async function readMcpResource(
  uri: string,
  token: McpAuth
) {
  const sectionMatch = uri.match(
    /^portfolio:\/\/cms\/section\/([a-z-]+)$/
  );
  if (sectionMatch) {
    const parsedSection = sectionSchema.safeParse(sectionMatch[1]);
    if (!parsedSection.success) {
      throw new Error(`Unknown CMS section in URI: ${uri}`);
    }
    requireSectionReadAccess(token, parsedSection.data);
    const content = await getSectionContent(parsedSection.data, {
      publicOnly: !token,
    });
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(
            { section: parsedSection.data, content },
            null,
            2
          ),
        },
      ],
    };
  }

  const postMatch = uri.match(/^portfolio:\/\/blog\/([a-z0-9-]+)$/);
  if (postMatch) {
    if (token && !tokenHasScope(token, "blog:read")) {
      throw new Error("This token needs the blog:read scope.");
    }
    const blog = await readBlog();
    const post = token
      ? blog.posts.find((entry) => entry.slug === postMatch[1]) ||
        blog.trash.find((entry) => entry.slug === postMatch[1])
      : blog.posts.find(
          (entry) => entry.slug === postMatch[1] && entry.published
        );
    if (!post) {
      throw new Error(
        token
          ? `No blog post found for ${uri}`
          : `No published blog post found for ${uri}`
      );
    }
    return {
      contents: [
        {
          uri,
          mimeType: "text/markdown",
          text: `# ${post.title}\n\n${post.excerpt ? `> ${post.excerpt}\n\n` : ""}${post.content}`,
        },
      ],
    };
  }

  throw new Error(`Unsupported resource URI: ${uri}`);
}
