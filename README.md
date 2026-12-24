# About Me

> _"A normal life is boring."_

### Mobile & Web Developer | Web3 Enthusiast

#### Personal Information

- **Full Name:** Somtochukwu Kelechi Onwuajuese
- **Nationality:** Nigerian
- **Specialization:** Web3, Mobile, and Web Development

#### Professional Profile

- **Also Known As:** Mazi, Agba-dev, Akwara
- **Zodiac Sign:** Cancer (July 12)
- **Work Preference:**
  - Available for: Freelance, Remote, Hybrid
  - Open to: On-site roles and relocation opportunities

[**View My Portfolio**](https://maziofweb3.online/)

---

# Portfolio Website with CMS

A full-stack personal portfolio and blog with a built-in CMS. Every public page is editable from a protected dashboard, including the homepage hero, about page, projects, contact page, tip page, blog posts, navbar, and footer.

## Features

- **CMS for every public page:** Edit hero, about, projects, contact, tip, blog, and site chrome content from `/cms`.
- **Blog Studio:** Markdown editor with live preview, SEO fields, cover images, tags, categories, publish/featured toggles, drag-and-drop ordering, and duplicate/delete actions.
- **Choice Tabs:** Build accessible OS or tool-choice tabs where each tab keeps its own Markdown and code blocks.
- **Auto-numbered Steps:** Create ordered step lists with optional titles. Numbers are generated automatically on the published article.
- **Copyable command blocks:** Every fenced code block renders with a language label and a Copy button. The CMS also includes a command builder.
- **Media Library:** Upload images to Cloudinary, manage alt text, preview thumbnails, and insert images at the cursor.
- **Scrollytelling media:** Section images become sticky side media on desktop, alternating left and right. As media slides in, section text visibly moves away to the opposite side. Side media collapses completely when hidden so text re-centers, and stacks inline on mobile. Article sections also use gentle scroll snapping.
- **Section controls:** Every top-level heading is a section with an anchor ID and per-section snap toggle, editable from the CMS Sections & snap panel.
- **Responsive and accessible:** Theme switching, keyboard-friendly tabs, reduced-motion support, and mobile navigation.
- **SEO:** Per-page metadata, per-post SEO overrides, canonical URLs, Open Graph and Twitter/X cards, Article JSON-LD, `sitemap.xml`, and `robots.txt`.
- **Contact and tip flows:** Contact form email delivery, crypto tipping with wallet connection, transaction confirmation, and email receipts.
- **Loading states:** Pending indicators for saves, auth checks, uploads, and form submissions.
- **Visual extras:** Animated grid and cursor, tech-stack physics, and a silhouette aura background kept behind every public component.

## Tech Stack

- **Framework:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui, Framer Motion
- **Database:** Supabase Postgres with RLS enabled and deny-by-default policies
- **Authentication:** NextAuth.js credentials provider with JWT sessions
- **Media Storage:** Cloudinary
- **Email:** Nodemailer with Gmail app passwords
- **Web3:** wagmi, viem, RainbowKit
- **Markdown:** react-markdown, remark-gfm, remark-directive

## Prerequisites

- Node.js 20.9+ and npm
- A Supabase project and the Supabase CLI
- A Cloudinary account for CMS image uploads
- A Gmail account with an app password for contact and receipt email
- Basic knowledge of Next.js and React

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/maziofweb3/portfolio_01.git
   cd portfolio_01
   ```

2. **Install dependencies and configure environment**

   ```bash
   npm install --legacy-peer-deps
   cp .env.example .env
   ```

   Fill in the values in `.env` using the table below.

3. **Apply the Supabase migrations**

   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```

4. **Seed content and create the admin user**

   ```bash
   npm run seed-content
   npm run setup-admin
   ```

   `seed-content` populates missing content sections and default articles. `setup-admin` hashes `ADMIN_PASSWORD` with bcrypt and inserts the admin from `ADMIN_EMAIL`.

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`. The CMS is at `http://localhost:3000/cms` with login at `/cms/login`.

## Environment Variables

All values belong in `.env` locally and in your hosting provider's environment settings for production.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only Supabase key used by API routes and scripts |
| `NEXTAUTH_SECRET` | Yes | Secret for signing NextAuth sessions |
| `NEXTAUTH_URL` | Yes | Base URL for NextAuth, e.g. `http://localhost:3000` or your production URL |
| `ADMIN_EMAIL` | Yes | Email used by `npm run setup-admin` and CMS login |
| `ADMIN_PASSWORD` | Yes | Password used by `npm run setup-admin` |
| `MAIL_USER` | Yes | Gmail address used to send contact and receipt emails |
| `MAIL_PASS` | Yes | Gmail app password |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name for blog and CMS uploads |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `SUPABASE_DB_PASSWORD` | Local CLI only | Database password used by the Supabase CLI for `db push` |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL for metadata, sitemap, and robots, e.g. `https://maziofweb3.online` |

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `NEXTAUTH_SECRET`, `MAIL_PASS`, or Cloudinary secrets with a `NEXT_PUBLIC_` prefix.

## CMS

After signing in at `/cms/login`, the workspace provides:

- `/cms` - overview dashboard
- `/cms/hero` - homepage hero, typewriter text, CTA buttons, profile image, and tech stack
- `/cms/about` - bio, profile image, skills, experience, and education
- `/cms/projects` - projects, images, tags, source, and live links
- `/cms/blog` - full-screen blog studio
- `/cms/contact` - contact details and social links
- `/cms/tip` - tip page copy, wallet address, tokens, and QR image
- `/cms/site` - navbar items, brand image, and footer settings

CMS pages use a dedicated dark dashboard shell with no public navbar, footer, or animated background. Saves stay on the current page with a status toast. The CMS is protected by NextAuth; public content reads are exposed through server-only API routes, while all CMS write requests require an authenticated session.

### Blog Authoring

The Blog Studio saves articles to Supabase in the exact order shown in the sidebar, and that order is used on the public `/blog` listing. Drafts remain hidden publicly.

Supported Markdown includes headings, lists, links, tables, quotes, images, and fenced code blocks. Custom directives add richer article blocks:

**Choice tabs**

```markdown
::::tabs[Choose your operating system]
:::tab[Linux]
Linux instructions here.
:::
:::tab[macOS]
macOS instructions here.
:::
::::
```

**Auto-numbered steps**

```markdown
::::steps[Configure OpenCode]
:::step[Install the CLI]
Step body with Markdown and code blocks.
:::
:::step[Pick a model]
Another step body.
:::
::::
```

Do not type numbers into step titles; the renderer numbers each step automatically.

**Side media**

Place a standalone image directly under the heading it illustrates, optionally followed by an italic caption:

```markdown
## Pick a free model

![Terminal listing free models](/blog/terminal-free-models.png)

*The free models available on my machine.*
```

Images outside fences, tabs, and steps become section media. Placement can be set in the CMS as Auto side, Left, Right, or Inline, or with a directive such as:

```markdown
:::media{side="left"}
![Alt text](/blog/example.png)
:::
```

Auto placement alternates left and right between media sections. Sections without media stay centered.

**Section IDs and snap**

Every H2-H4 heading starts a section. Give a section a stable anchor ID and control scroll snapping with heading attributes:

```markdown
## Pick a free model {#pick-a-free-model .snap}

## Extra notes {#extra-notes .no-snap}
```

`snap` is enabled by default, so a plain `## Heading` still snaps and receives an automatic slug ID. Use `{#custom-id .no-snap}` to opt out of snap scrolling for one section. The CMS **Sections & snap** panel detects every section, lets you edit its ID and snap toggle, and can insert an identified heading at the cursor. The published article snaps between sections and uses these IDs for deep links.

### Local article files

The repository keeps editable copies of the built-in articles in `content/blog/*.md`. `lib/blog-content.ts` is the generated fallback used by the app and seed script. After editing a local Markdown article, regenerate the fallback:

```bash
node scripts/generate-blog-content.mjs
```

At runtime, Supabase stores the live blog content. Use `/cms/blog` to edit live posts.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run seed-content` | Seed missing Supabase content sections and default articles |
| `npm run setup-admin` | Create the CMS admin user from `ADMIN_EMAIL` and `ADMIN_PASSWORD` |

## Project Structure

```text
app/
  api/                    NextAuth, CMS, contact email, and receipt routes
  blog/                   Public blog listing and article pages
  cms/(workspace)/        Authenticated CMS dashboard pages
  cms/login/              CMS login page
  about/ contact/ projects/ tip_me/
  globals.css             Theme, markdown, steps, tabs, and scrollytelling styles
  sitemap.ts robots.ts    Generated SEO routes
components/
  cms/                    CMS shell, primitives, and shared hooks
  ui/                     shadcn/ui components
  blog-*.tsx              Tabs, steps, builders, guide, and media library
  scrollytelling-article.tsx
  markdown-content.tsx
  code-block.tsx
content/blog/             Local Markdown copies of built-in articles
lib/
  db/                     Supabase content and admin queries
  validation/             Zod content schemas
  blog-sections.ts        Markdown section and side-media parser
  remark-blog-tabs.ts     Tabs, steps, and media remark transforms
  seo.ts                  Site metadata constants and URL helpers
  content-defaults.ts     Fallback content
supabase/migrations/      Postgres schema, RLS setup, and default section seeds
scripts/                  Admin setup, content seeding, and blog generation
```

## Supabase Notes

- `supabase/migrations/` creates `admin_users` and `content_sections`.
- Both tables have RLS enabled with no anon or authenticated policies; public API access to the tables is revoked.
- The app reads and writes through server-only routes using the service role key, which bypasses RLS.
- The `content_sections` table stores one JSONB row per section: `hero`, `about`, `contact`, `projects`, `blog`, `site`, and `tip`.
- Supabase free-tier projects can pause after inactivity. Open the Supabase dashboard periodically or upgrade the project to keep the site and CMS available.

## SEO and Deployment

- Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin, such as `https://maziofweb3.online`.
- Metadata, Open Graph images, Twitter/X cards, canonical URLs, `sitemap.xml`, and `robots.txt` use the helpers in `lib/seo.ts`.
- Disallow `/cms` and `/api/` in `robots.txt`.
- Production is deployed on Vercel with the environment variables configured in the project settings.

### Verification

```bash
npm run typecheck
npm run lint
npm run build
```
