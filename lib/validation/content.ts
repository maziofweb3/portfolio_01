import { z } from "zod";

export const CONTENT_SECTIONS = [
  "hero",
  "about",
  "contact",
  "projects",
  "blog",
  "site",
  "tip",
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

export const heroContentSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().default("FullStack"),
  subtitleSuffix: z.string().default("Developer"),
  description: z.string().default(""),
  ctaText: z.string().default("Get Started"),
  ctaLink: z.string().default("/projects"),
  secondaryCtaText: z.string().default("About Me"),
  secondaryCtaLink: z.string().default("/about"),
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
});
export type BlogPost = z.infer<typeof blogPostSchema>;

export const blogContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  posts: z.array(blogPostSchema).default([]),
});
export type BlogContent = z.infer<typeof blogContentSchema>;

export const siteContentSchema = z.object({
  brandName: z.string().min(1).default("Somtochukwu"),
  brandImage: mediaSchema.optional(),
  navItems: z.array(navItemSchema).default([]),
  footerText: z.string().default("SOMTOCHUKWU - ALL RIGHTS RESERVED"),
  footerSourceLabel: z.string().default("[SOURCE]"),
  footerSourceUrl: z.string().default("https://github.com/soomtochukwu/Portfolio"),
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
});
export type TipContent = z.infer<typeof tipContentSchema>;

export const contentSchemas = {
  hero: heroContentSchema,
  about: aboutContentSchema,
  contact: contactContentSchema,
  projects: projectsContentSchema,
  blog: blogContentSchema,
  site: siteContentSchema,
  tip: tipContentSchema,
} as const;

export type SectionContentMap = {
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
  projects: ProjectsContent;
  blog: BlogContent;
  site: SiteContent;
  tip: TipContent;
};
