import { z } from "zod";

export const CONTENT_SECTIONS = [
  "hero",
  "about",
  "contact",
  "projects",
  "blog",
  "site",
  "tip",
  "quote",
] as const;
export type ContentSection = (typeof CONTENT_SECTIONS)[number];

export const mediaSchema = z.object({
  url: z.string().min(1),
  alt: z.string().default(""),
  type: z.enum(["image", "video", "document"]).default("image"),
  filename: z.string().default(""),
});
export type MediaItem = z.infer<typeof mediaSchema>;

export const navItemSchema = z.object({
  name: z.string().min(1),
  path: z.string().min(1),
});

export const techStackItemSchema = z.object({
  name: z.string().min(1),
  icon: z.string().default("⚡"),
});

export const heroCtaSchema = z.object({
  text: z.string().min(1),
  link: z.string().min(1),
  variant: z.enum(["primary", "secondary"]).default("secondary"),
});
export type HeroCta = z.infer<typeof heroCtaSchema>;

export const heroContentSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().default("FullStack"),
  subtitleSuffix: z.string().default("Developer"),
  description: z.string().default(""),
  ctaText: z.string().default("Get Started"),
  ctaLink: z.string().default("/projects"),
  secondaryCtaText: z.string().default("About Me"),
  secondaryCtaLink: z.string().default("/about"),
  ctas: z.array(heroCtaSchema).default([]),
  typeAnimationSequence: z.array(z.string()).default([]),
  profileImage: mediaSchema.optional(),
  techStackTitle: z.string().default("[My Tech Stack]"),
  techStackDescription: z.string().default("> ...what I'm good at"),
  techStack: z.array(techStackItemSchema).default([]),
});
export type HeroContent = z.infer<typeof heroContentSchema>;

export const aboutContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  bio: z.string().default(""),
  profileImage: mediaSchema.optional(),
  skills: z.array(z.string()).default([]),
  experience: z
    .array(
      z.object({
        title: z.string().default(""),
        company: z.string().default(""),
        duration: z.string().default(""),
        description: z.string().default(""),
      })
    )
    .default([]),
  education: z
    .array(
      z.object({
        degree: z.string().default(""),
        institution: z.string().default(""),
        year: z.string().default(""),
        description: z.string().default(""),
      })
    )
    .default([]),
});
export type AboutContent = z.infer<typeof aboutContentSchema>;

export const contactContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  availability: z.string().default(""),
  socialLinks: z
    .array(
      z.object({
        platform: z.string().default(""),
        url: z.string().default(""),
        icon: z.string().optional(),
      })
    )
    .default([]),
});
export type ContactContent = z.infer<typeof contactContentSchema>;

export const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  image: mediaSchema.optional(),
  tags: z.array(z.string()).default([]),
  githubUrl: z.string().default(""),
  liveUrl: z.string().default(""),
  installUrl: z.string().default(""),
  featured: z.boolean().default(false),
  order: z.number().default(0),
});
export type Project = z.infer<typeof projectSchema>;

export const projectsContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  projects: z.array(projectSchema).default([]),
});
export type ProjectsContent = z.infer<typeof projectsContentSchema>;

export const blogPostSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase words separated by hyphens"),
  title: z.string().min(1),
  excerpt: z.string().default(""),
  content: z.string().default(""),
  coverImage: mediaSchema.optional(),
  media: z.array(mediaSchema).default([]),
  tags: z.array(z.string()).default([]),
  category: z.string().default("Engineering"),
  author: z.string().default("Somtochukwu Kelechi Onwuajuese"),
  publishedAt: z.string().default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
  readTime: z.string().default(""),
  showTableOfContents: z.boolean().default(true),
  showReadingProgress: z.boolean().default(true),
  xPostUrl: z.string().default(""),
  xQuoteText: z.string().default(""),
});
export type BlogPost = z.infer<typeof blogPostSchema>;

export const trashedBlogPostSchema = blogPostSchema.extend({
  deletedAt: z.string().default(""),
  originalIndex: z.number().default(-1),
});
export type TrashedBlogPost = z.infer<typeof trashedBlogPostSchema>;

export const blogContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  posts: z.array(blogPostSchema).default([]),
  trash: z.array(trashedBlogPostSchema).default([]),
});
export type BlogContent = z.infer<typeof blogContentSchema>;

export const uiThemeIdSchema = z.enum([
  "terminal",
  "editorial",
  "workbench",
  "print",
]);

export const siteContentSchema = z.object({
  brandName: z.string().min(1).default("Somtochukwu"),
  brandImage: mediaSchema.optional(),
  backgroundImage: mediaSchema.optional(),
  navItems: z.array(navItemSchema).default([]),
  footerText: z.string().default("SOMTOCHUKWU - ALL RIGHTS RESERVED"),
  footerSourceLabel: z.string().default("[SOURCE]"),
  footerSourceUrl: z.string().default("https://github.com/maziofweb3/portfolio_01"),
  defaultUiTheme: uiThemeIdSchema.default("terminal"),
  enabledThemes: z
    .array(uiThemeIdSchema)
    .min(1)
    .default(["terminal", "editorial", "workbench", "print"]),
  showThemeSwitcher: z.boolean().default(true),
  showCustomPointer: z.boolean().default(true),
  workbenchHandle: z.string().default("mazi@lagos"),
  workbenchRepo: z.string().default("~/portfolio · main"),
  workbenchRole: z.string().default("developer"),
  workbenchFocus: z.string().default("Web2 + Web3"),
  workbenchStatus: z.string().default("open"),
  printClosingTitle: z
    .string()
    .default("Have a project in mind? Let's talk about it."),
  printClosingCtaLabel: z.string().default("Get in touch"),
  printClosingCtaHref: z.string().default("/contact"),
});
export type SiteContent = z.infer<typeof siteContentSchema>;

export const tipContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  cardTitle: z.string().default("Send a Crypto Tip"),
  cardDescription: z.string().default(""),
  walletAddress: z.string().default(""),
  acceptedTokens: z.array(z.string()).default(["ETH"]),
  qrImage: mediaSchema.optional(),
  note: z.string().default(""),
  // Nestuge-ready fields. The hosted checkout URL can be pasted later without
  // changing the schema or component code.
  nestugeEnabled: z.boolean().default(false),
  nestugeUrl: z.string().default(""),
  nestugeTitle: z.string().default("Tip with Nestuge"),
  nestugeDescription: z
    .string()
    .default("Pay securely with card, bank transfer or mobile money via Nestuge."),
  nestugeButtonText: z.string().default("Continue to Nestuge"),
  nestugeAmounts: z.array(z.string()).default(["5", "10", "25", "50"]),
  showCrypto: z.boolean().default(true),
});
export type TipContent = z.infer<typeof tipContentSchema>;

export const quoteServiceOptionSchema = z.object({
  label: z.string().min(1),
  description: z.string().default(""),
  low: z.number().min(0).default(0),
  high: z.number().min(0).default(0),
  delivery: z.string().default(""),
});

export const quoteFaqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().default(""),
});

export const quoteServiceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(""),
  icon: z.string().default("✦"),
  baseLow: z.number().min(0).default(0),
  baseHigh: z.number().min(0).default(0),
  options: z.array(quoteServiceOptionSchema).default([]),
  addOns: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        description: z.string().default(""),
        low: z.number().min(0).default(0),
        high: z.number().min(0).default(0),
      })
    )
    .default([]),
  nestugeUrl: z.string().default(""),
});

export const quoteContentSchema = z.object({
  title: z.string().min(1).default("Get an Estimate"),
  eyebrow: z.string().default("[QUOTE]"),
  description: z.string().default(""),
  disclaimer: z.string().default(""),
  currency: z.string().default("USD"),
  ctaText: z.string().default("Send this estimate"),
  ctaNote: z.string().default(""),
  services: z.array(quoteServiceSchema).default([]),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
  seoKeywords: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  faqs: z.array(quoteFaqSchema).default([]),
});
export type QuoteContent = z.infer<typeof quoteContentSchema>;

export const contentSchemas = {
  hero: heroContentSchema,
  about: aboutContentSchema,
  contact: contactContentSchema,
  projects: projectsContentSchema,
  blog: blogContentSchema,
  site: siteContentSchema,
  tip: tipContentSchema,
  quote: quoteContentSchema,
} as const;

export type SectionContentMap = {
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
  projects: ProjectsContent;
  blog: BlogContent;
  site: SiteContent;
  tip: TipContent;
  quote: QuoteContent;
};
