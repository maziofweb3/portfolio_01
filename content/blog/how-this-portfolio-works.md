I built this portfolio to be more than a static showcase. Every public page — the hero, about page, projects, blog listing, contact details, quote calculator, navbar and footer — is controlled by a custom content management system (CMS) I built directly into the app. This post walks through how the whole thing works, from the database row to the rendered page, and why I chose a small, focused architecture instead of dropping in a heavy third-party CMS.

## The short version {#the-short-version .snap}

::::steps[How a save becomes a live page]
:::step[You edit in the CMS]
Each editor page loads its section from `/api/cms/<section>`, shows a live preview, and tracks unsaved changes.
:::
:::step[The API validates and stores JSON]
On save, the route checks your NextAuth session, validates the payload with Zod, uploads any images to Cloudinary, and upserts one JSONB row in Supabase.
:::
:::step[Public pages read on the server]
Every public route is a server component that reads the merged section from Supabase with the service-role key, then renders it. No public client ever touches the database directly.
:::
::::

The result is fast pages, one source of truth, and a CMS that looks and behaves exactly like the rest of the site.

## Why I built a custom CMS {#why-custom .snap}

Off-the-shelf CMS tools are great when your content fits their model. My site did not. I needed:

- A landing hero with a typewriter word sequence, repeatable call-to-action buttons and a physics-based tech stack.
- Blog posts with custom Markdown directives for choice tabs, auto-numbered steps, copyable command blocks, and sticky side media that reacts to scroll.
- A transparent estimate builder with services, tiers, add-ons and USD ranges.
- A dark, keyboard-friendly admin workspace that never shows the public navbar or background.

Building it myself meant I could keep the design system consistent and add exactly the features I wanted without fighting a plugin ecosystem.

## Architecture at a glance {#architecture .snap}

The stack is intentionally small:

- **Next.js App Router** for server-rendered public pages and API routes.
- **Supabase Postgres** with one `content_sections` row per section. Row Level Security is enabled with deny-by-default policies, and the app talks to it only from the server with the service-role key.
- **NextAuth credentials** for the admin login. Every CMS write route calls `getServerSession` before doing anything.
- **Zod schemas** in `lib/validation/content.ts` so invalid content can never be saved.
- **Cloudinary** for CMS image uploads and **Supabase Storage** for library files.
- **Tailwind CSS, shadcn/ui and Framer Motion** for the UI.

A typical request flows like this:

```text
Browser -> /api/cms/hero (POST, session cookie)
        -> validate with Zod
        -> upload image to Cloudinary (optional)
        -> upsert content_sections.content JSONB
Public page -> getPublicSection("hero")
            -> merge with defaults
            -> render server component
```

## One row per section {#one-row-per-section .snap}

The `content_sections` table is deliberately simple. It has a `section` primary key and a `content` JSONB column. The sections are `hero`, `about`, `projects`, `blog`, `contact`, `site`, `tip` and `quote`.

Two details make this reliable:

1. **Defaults are the schema floor.** If I add a new field later, existing rows still render because `mergeSectionContent` merges stored JSON over the default content before validating with Zod.
2. **Public reads are fault tolerant.** `getPublicSection` falls back to the default content if Supabase is unreachable, so a paused project or network blip does not take the whole site down.

The same pattern applies to legacy data. When I replaced two fixed CTA fields with a repeatable `ctas` array, the merge layer migrated old hero rows automatically instead of breaking production.

## The CMS workspace {#cms-workspace .snap}

The CMS lives under `/cms`. It uses its own layout and hides the public navbar, footer and animated background with a small `HideOnCms` wrapper. Inside, each editor shares the same plumbing:

- `useCmsSection` handles loading and saving with explicit loading and error states.
- `useUnsavedChanges` warns before leaving with unsaved edits.
- Shared primitives like `CmsPageHeader`, `CmsSectionCard`, `CmsItemActions` and `CmsImageField` keep reorder, duplicate, remove and upload buttons consistent.

A few features I added after using the CMS myself:

::::tabs[Editor quality-of-life]
:::tab[Hero & site]
Repeatable CTA buttons with primary/secondary styles, a background image uploader, and a header icon that always mirrors the hero profile image.
:::
:::tab[Blog Studio]
A local trash with restore and permanent delete, confirmation dialogs, drag-and-drop ordering, and a collapsible editor guide.
:::
:::tab[Dashboard]
A Supabase storage usage card that totals every bucket, plus quick links to every live page and editor.
:::
::::

## Blog Studio and scrollytelling {#blog-studio .snap}

Blog posts are stored inside the `blog` section row as an ordered `posts` array, with a separate `trash` array so deleting a post is reversible. The public blog listing uses the exact order from the studio; drafts stay private.

Instead of plain Markdown only, the renderer supports custom directives:

- `:::tabs` and `:::tab` become accessible choice tabs.
- `:::steps` and `:::step` become auto-numbered steps.
- Fenced code blocks become copyable command blocks.
- Standalone images become sticky side media on desktop.

Every top-level heading starts a section with an anchor ID and a snap toggle:

```markdown
## Choose a model {#choose-a-model .snap}

## Extra notes {#extra-notes .no-snap}
```

On desktop, sections with media alternate the media left and right. Media starts sliding out from under its content edge once at least 30% of the viewport height shows its section, while the text shifts the opposite way; on narrow screens it emerges vertically from beneath the stacked content. It tucks back under the same edge on exit, hides again once less than 27% of the viewport height shows the section, and then collapses out of the layout so the text re-centers after the last staggered card finishes. The media rail is never its own scroll container — scrolling while hovering over an image always scrolls the page.

## Search, sharing and performance {#seo .snap}

Because every page is server rendered from Supabase, metadata can be generated from the same content as the page:

- Canonical URLs, Open Graph and Twitter/X cards for every page and post.
- Per-post SEO title and description overrides.
- Article JSON-LD on blog posts.
- A dynamic `sitemap.xml` that includes published posts and static pages, plus `robots.txt` that blocks `/cms` and `/api`.

The admin side is intentionally dynamic, while public pages are simple server components with very little client JavaScript. Only the interactive parts — the typewriter, scroll effects, quote calculator, mobile menu and contact forms — ship as client components.

## Estimate builder without a backend service {#quote .snap}

The `/quote` page is a good example of content and logic living together. The CMS stores services, tiers and add-ons with low/high USD ranges. The client component calculates the range live, itemizes every line, keeps a sticky summary on mobile, and sends the selected scope to `/api/send-quote`, which validates the payload and emails the enquiry. No payment is taken upfront, and the pricing rules are editable without deploying code.

## What I would do differently {#lessons .snap}

A few lessons from building this:

- **Start with the schema.** Zod plus defaults made every later feature (trash, repeatable CTAs, quote ranges) a small change instead of a migration crisis.
- **Keep writes behind one gate.** Checking the session in every write route is repetitive, but it is easy to audit and keeps RLS deny-by-default honest.
- **Design the CMS for the person using it.** Confirmation dialogs, trash, loading states and a collapsible guide matter as much as the public animations.
- **Test scroll behaviour on real hardware.** Trackpad momentum, touch ripple and sticky media behave very differently from a desktop mouse; always check the landing page and long articles on a phone.

The site is open source. You can read the full implementation in the [portfolio repository](https://github.com/maziofweb3/portfolio_01).
