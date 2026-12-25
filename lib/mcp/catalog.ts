export const MCP_SERVER_NAME = "maziofweb3-portfolio-cms";
export const MCP_SERVER_VERSION = "1.0.0";
export const MCP_ENDPOINT_PATH = "/api/mcp";

export const MCP_SCOPES = [
  {
    id: "blog:read",
    label: "Read blog",
    description: "List, search and read blog posts, drafts and trashed posts.",
  },
  {
    id: "blog:write",
    label: "Write blog",
    description:
      "Create, edit, reorder, trash, restore and publish blog posts and blog page copy.",
  },
  {
    id: "cms:read",
    label: "Read CMS content",
    description:
      "Read any public page section: hero, about, projects, quote, tip, site and more.",
  },
  {
    id: "cms:write",
    label: "Edit CMS content",
    description:
      "Update public page sections (quote, tip, projects, hero, about, contact, site). Blog writes use blog:write.",
  },
  {
    id: "mcp:admin",
    label: "MCP admin",
    description:
      "Reserved for MCP administration and token/audit workflows. Grant only to trusted automation.",
  },
] as const;

export type McpScope = (typeof MCP_SCOPES)[number]["id"];
export const ALL_MCP_SCOPES: McpScope[] = MCP_SCOPES.map((scope) => scope.id);

export function isMcpScope(value: string): value is McpScope {
  return (ALL_MCP_SCOPES as string[]).includes(value);
}

export const MCP_SCOPE_LABELS: Record<McpScope, string> = MCP_SCOPES.reduce(
  (acc, scope) => {
    acc[scope.id] = scope.label;
    return acc;
  },
  {} as Record<McpScope, string>
);

export type McpToolCategory = "discovery" | "blog" | "cms";

export type McpToolDefinition = {
  name: string;
  title: string;
  description: string;
  category: McpToolCategory;
  requiredScopes: McpScope[];
  /** Any listed scope is enough at the route level; handlers may narrow further. */
  inputSchema: Record<string, unknown>;
};

const sectionEnum = [
  "hero",
  "about",
  "contact",
  "projects",
  "blog",
  "site",
  "tip",
  "quote",
];

const caseFields = {
  title: { type: "string", description: "Post title." },
  slug: {
    type: "string",
    description:
      "Lowercase URL slug using letters, numbers and hyphens. Generated from title if omitted on create.",
  },
  excerpt: {
    type: "string",
    description: "Short summary shown on the blog index and in search/social previews.",
  },
  content: {
    type: "string",
    description:
      "Full article body in Markdown. Supports headings, lists, links, code blocks, tables and images.",
  },
  tags: {
    type: "array",
    items: { type: "string" },
    description: "Topic tags shown on cards and article pages.",
  },
  category: {
    type: "string",
    description: "Post category, e.g. Engineering, Web3, Tutorials.",
  },
  author: {
    type: "string",
    description: "Author name. Defaults to Somtochukwu Kelechi Onwuajuese.",
  },
  publishedAt: {
    type: "string",
    description: "Publication date in YYYY-MM-DD format.",
  },
  featured: {
    type: "boolean",
    description: "Feature the post on the blog index.",
  },
  published: {
    type: "boolean",
    description:
      "true to publish publicly, false to keep it as a CMS draft. Defaults to true on create.",
  },
  seoTitle: {
    type: "string",
    description: "Optional SEO/Open Graph title override.",
  },
  seoDescription: {
    type: "string",
    description: "Optional meta description (aim for 150–160 characters).",
  },
  readTime: {
    type: "string",
    description: "Optional read-time label, e.g. '6 min read'. Estimated if omitted.",
  },
  showTableOfContents: {
    type: "boolean",
    description: "Show the table of contents on the article page.",
  },
  showReadingProgress: {
    type: "boolean",
    description: "Show the reading progress bar on the article page.",
  },
  xPostUrl: {
    type: "string",
    description:
      "Announcement post URL on X. Enables Like/Repost/Quote actions in the article share menu.",
  },
  xQuoteText: {
    type: "string",
    description:
      "Optional copy used for the Quote action. @tweetSomto is appended automatically if missing.",
  },
};

const coverImageSchema = {
  type: "object",
  description:
    "Media object for a cover image. URL must be a public https URL (for example Cloudinary).",
  properties: {
    url: { type: "string" },
    alt: { type: "string" },
    type: { type: "string", enum: ["image", "video", "document"] },
    filename: { type: "string" },
  },
  required: ["url"],
};

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "get_cms_overview",
    title: "Get CMS overview",
    description:
      "Start here. Returns the public site URL, available CMS sections with content counts, and MCP guidance. Works without a token for public page content and published posts.",
    category: "discovery",
    requiredScopes: ["cms:read", "blog:read"],
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "list_sections",
    title: "List CMS sections",
    description:
      "Summarise every editable public page section (hero, about, projects, blog, contact, quote, tip, site) with top-level keys and item counts. Works with cms:read or blog:read.",
    category: "discovery",
    requiredScopes: ["cms:read", "blog:read"],
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "get_section",
    title: "Get CMS section",
    description:
      "Read the full merged CMS content for one section. Without a token this is public read-only and the blog section contains published posts only. Use cms:read for hero/about/contact/projects/site/tip/quote or blog:read for the full blog section.",
    category: "cms",
    requiredScopes: ["cms:read", "blog:read"],
    inputSchema: {
      type: "object",
      properties: {
        section: { type: "string", enum: sectionEnum },
      },
      required: ["section"],
      additionalProperties: false,
    },
  },
  {
    name: "update_section",
    title: "Update CMS section",
    description:
      "Update a non-blog CMS section with validated content. mode=merge (default) shallow-merges top-level fields into the current content; arrays and nested objects must be supplied in full. mode=replace replaces the whole section. Blog sections require blog:write; all other sections require cms:write.",
    category: "cms",
    requiredScopes: ["cms:write", "blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        section: { type: "string", enum: sectionEnum },
        mode: {
          type: "string",
          enum: ["merge", "replace"],
          default: "merge",
        },
        content: {
          type: "object",
          description:
            "Section content object. Use get_section first to see the exact shape and existing values.",
          additionalProperties: true,
        },
      },
      required: ["section", "content"],
      additionalProperties: false,
    },
  },
  {
    name: "list_blogs",
    title: "List blog posts",
    description:
      "List blog posts with metadata (slug, title, status, tags, dates, X announcement URL) without full article bodies. Without a token only published posts are returned; listing drafts or trash requires a blog:read token. Filter by status and search title/slug/excerpt/tags.",
    category: "blog",
    requiredScopes: ["blog:read"],
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["all", "published", "draft", "trash"],
          default: "all",
        },
        query: {
          type: "string",
          description: "Optional case-insensitive search across title, slug, excerpt and tags.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_blog_post",
    title: "Get blog post",
    description:
      "Read a single blog post by slug, including its full Markdown content and CMS settings. Public reads without a token only return published posts; authenticated reads also check drafts and trash.",
    category: "blog",
    requiredScopes: ["blog:read"],
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Post slug." },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "create_blog_post",
    title: "Create blog post",
    description:
      "Create a blog post from Markdown. Writes to the same CMS store as /cms/blog, so the post appears there immediately. Slug is generated from the title if omitted. Defaults: published=true, featured=false, category=Engineering, publishedAt=today, readTime estimated from content.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        title: caseFields.title,
        slug: caseFields.slug,
        excerpt: caseFields.excerpt,
        content: caseFields.content,
        coverImage: coverImageSchema,
        media: {
          type: "array",
          items: coverImageSchema,
          description: "Additional media library items for the post.",
        },
        tags: caseFields.tags,
        category: caseFields.category,
        author: caseFields.author,
        publishedAt: caseFields.publishedAt,
        featured: caseFields.featured,
        published: caseFields.published,
        seoTitle: caseFields.seoTitle,
        seoDescription: caseFields.seoDescription,
        readTime: caseFields.readTime,
        showTableOfContents: caseFields.showTableOfContents,
        showReadingProgress: caseFields.showReadingProgress,
        xPostUrl: caseFields.xPostUrl,
        xQuoteText: caseFields.xQuoteText,
      },
      required: ["title", "content"],
      additionalProperties: false,
    },
  },
  {
    name: "update_blog_post",
    title: "Update blog post",
    description:
      "Partially update an existing blog post by slug. Only supplied fields change. Use newSlug to rename the slug (validated for uniqueness). Set coverImage to null to remove it, or published to true/false to publish/unpublish.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "Current slug of the post to update.",
        },
        newSlug: {
          type: "string",
          description: "Optional replacement slug.",
        },
        title: caseFields.title,
        excerpt: caseFields.excerpt,
        content: caseFields.content,
        coverImage: {
          anyOf: [coverImageSchema, { type: "null" }],
          description: "Replacement cover image object, or null to remove the cover.",
        },
        media: {
          type: "array",
          items: coverImageSchema,
          description: "Replacement media library array.",
        },
        tags: caseFields.tags,
        category: caseFields.category,
        author: caseFields.author,
        publishedAt: caseFields.publishedAt,
        featured: caseFields.featured,
        published: caseFields.published,
        seoTitle: caseFields.seoTitle,
        seoDescription: caseFields.seoDescription,
        readTime: caseFields.readTime,
        showTableOfContents: caseFields.showTableOfContents,
        showReadingProgress: caseFields.showReadingProgress,
        xPostUrl: caseFields.xPostUrl,
        xQuoteText: caseFields.xQuoteText,
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "delete_blog_post",
    title: "Delete or trash blog post",
    description:
      "Move a blog post to the CMS trash by default (recoverable with restore_blog_post). Set permanent=true to delete it forever. Removes the post from the public blog.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        permanent: {
          type: "boolean",
          default: false,
          description: "When true, permanently remove from active posts and trash.",
        },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "restore_blog_post",
    title: "Restore trashed blog post",
    description:
      "Restore a post from the CMS trash back into the active posts list at its original position when possible. Fails if a duplicate active slug exists.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "reorder_blog_posts",
    title: "Reorder blog posts",
    description:
      "Set the order of active blog posts shown in the CMS and on the blog index. orderedSlugs must contain every active post slug exactly once.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        orderedSlugs: {
          type: "array",
          items: { type: "string" },
          description: "All active post slugs in the desired order.",
        },
      },
      required: ["orderedSlugs"],
      additionalProperties: false,
    },
  },
  {
    name: "update_blog_page",
    title: "Update blog page copy",
    description:
      "Update the blog index heading and description shown on /blog without touching posts.",
    category: "blog",
    requiredScopes: ["blog:write"],
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
      },
      additionalProperties: false,
    },
  },
];

export const MCP_TOOL_MAP = new Map(
  MCP_TOOLS.map((tool) => [tool.name, tool])
);

/**
 * Read-only tools that can be used without a Bearer token. Anonymous MCP
 * clients only ever see published pages and published blog posts.
 */
export const PUBLIC_MCP_TOOL_NAMES = [
  "get_cms_overview",
  "list_sections",
  "get_section",
  "list_blogs",
  "get_blog_post",
] as const;

const PUBLIC_MCP_TOOL_SET = new Set<string>(PUBLIC_MCP_TOOL_NAMES);

export function isPublicMcpTool(name: string) {
  return PUBLIC_MCP_TOOL_SET.has(name);
}

/**
 * Explicit allowlist of CMS sections that may be read without a token.
 * Keep private/admin sections out of this list even if they are not linked
 * from any public page.
 */
export const PUBLIC_MCP_SECTION_NAMES = [
  "hero",
  "about",
  "contact",
  "projects",
  "blog",
  "site",
  "tip",
  "quote",
] as const;

const PUBLIC_MCP_SECTION_SET = new Set<string>(PUBLIC_MCP_SECTION_NAMES);

export function isPublicMcpSection(section: string) {
  return PUBLIC_MCP_SECTION_SET.has(section);
}

export const MCP_PROMPTS = [
  {
    name: "write_blog_post",
    description:
      "Guided workflow for drafting and publishing a blog post through the portfolio CMS MCP tools.",
    arguments: [
      {
        name: "topic",
        description: "What the article should be about.",
        required: true,
      },
      {
        name: "notes",
        description: "Optional links, outline, code snippets or special instructions.",
        required: false,
      },
    ],
  },
] as const;

export function buildBlogPrompt(topic: string, notes?: string) {
  return [
    "You are writing for Somtochukwu's portfolio blog via the portfolio CMS MCP server.",
    "Workflow:",
    "1. Call list_blogs to see existing posts and avoid duplication.",
    "2. If needed, call get_section for section=blog to check page copy and style clues.",
    "3. Draft the full article in Markdown with a clear SEO title, excerpt, tags and slug.",
    "4. Call create_blog_post (or update_blog_post for an existing slug). Use published=false first if the user asked for a draft.",
    "5. Re-read the saved post with get_blog_post and report the slug, status and public URL.",
    "Style: practical, honest, specific, first-person where natural, no filler or generic AI phrasing.",
    "",
    `Topic: ${topic}`,
    notes ? `Extra notes: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
