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

A full-stack personal portfolio, blog and estimate builder with a built-in CMS. Every public page is editable from a protected dashboard, including the homepage hero, about page, projects, contact page, quote/estimate page, tip page, blog posts, navbar, page background, and footer.

## Features

- **CMS for every public page:** Edit hero, about, projects, contact, quote, tip, blog, and site chrome content from `/cms`.
- **Hero controls:** Repeatable call-to-action buttons with primary/secondary styles, editable typewriter words, and a navbar header icon that always mirrors the Hero profile image.
- **Background & branding:** Upload or replace the right-side page background image and fallback brand image from `/cms/site`.
- **Blog Studio:** Markdown editor with live preview, SEO fields, cover images, tags, categories, publish/featured toggles, drag-and-drop ordering, duplicate actions, and a confirmation-gated trash with restore and permanent delete.
- **Choice Tabs:** Build accessible OS or tool-choice tabs where each tab keeps its own Markdown and code blocks.
- **Auto-numbered Steps:** Create ordered step lists with optional titles. Numbers are generated automatically on the published article.
- **Copyable command blocks:** Every fenced code block renders with a language label and a Copy button. The CMS also includes a command builder.
- **Media Library:** Upload images to Cloudinary, manage alt text, preview thumbnails, and insert inline images at the cursor.
- **Section anchors:** Every top-level heading is a section with a stable anchor ID for deep links, editable from the CMS Sections & anchors panel.
- **Reading tools:** Blog articles show a sticky Table of Contents in the empty right margin on wide screens, scrollspy highlighting for the section in view, and a top reading progress bar. Both are generated from CMS headings and can be toggled per post in the CMS.
- **Responsive and accessible:** Theme switching, keyboard-friendly tabs, reduced-motion support, and mobile navigation.
- **SEO:** Per-page metadata, per-post SEO overrides, canonical URLs, Open Graph and Twitter/X cards, Article JSON-LD, `sitemap.xml`, and `robots.txt`.
- **Quote & estimate builder:** CMS-managed services, tiers and optional add-ons with transparent USD low/high ranges, a live itemized breakdown, sticky mobile summary, and an enquiry form that emails the selected scope. No payment is taken upfront.
- **Contact & email flows:** Contact form with a TipTap rich-text message editor (headings, bold/italic/underline/strikethrough, lists, quotes, inline code/code blocks, links, alignment, undo/redo), inline images and PDF/TXT/DOC/DOCX attachments (up to 4 files and 3.5 MB total, with browser-side image resizing, drag-and-drop and paste). Messages are sanitized server-side and sent through Gmail SMTP as formatted HTML with inline `cid:` images, listed attachments and a plain-text fallback. Quote enquiry delivery uses the same SMTP flow with loading, success and error states. The legacy `/tip_me` support page remains CMS-managed if you want to keep it.
- **MCP agent infrastructure:** Connect any MCP-capable agent to the portfolio at `/api/mcp` (Streamable HTTP, stateless JSON-RPC). Public pages and published blog posts are readable without authentication; creating/editing blog posts and CMS sections requires a scoped Bearer token created in `/cms/mcp`, with hashed storage, revocation and an audit log.
- **CMS dashboard:** Storage usage card showing total Supabase Storage used, percent used, remaining quota and per-bucket breakdown, with loading, error and retry states. Includes quick links to every live page and editor.
- **Optional Nestuge checkout:** For deposits or client checkout later, connect Nestuge instead of collecting payment in the estimate form. See [Payments and Nestuge](#payments-and-nestuge).
- **Loading states:** Pending indicators for saves, auth checks, uploads, CMS dashboard cards, and form submissions.
- **Visual extras:** Animated grid and cursor, touch ripple on mobile, tech-stack physics, and a CMS-managed silhouette aura background kept behind every public component.

## Tech Stack

- **Framework:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui, Framer Motion
- **Database:** Supabase Postgres with RLS enabled and deny-by-default policies
- **Authentication:** NextAuth.js credentials provider with JWT sessions
- **Media Storage:** Cloudinary
- **Email:** Nodemailer with Gmail app passwords, sanitized rich-text HTML
- **Rich text:** TipTap editor with `sanitize-html` server-side allowlist
- **Payments (optional):** Nestuge checkout/API for deposits if you choose to enable them
- **Web3:** wagmi, viem, RainbowKit
- **Markdown:** react-markdown, remark-gfm, remark-directive

## Prerequisites

- Node.js 20.9+ and npm
- A Supabase project and the Supabase CLI
- A Cloudinary account for CMS image uploads
- A Gmail account with an app password for contact and quote enquiry email (see Email diagnostics)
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
| `MAIL_USER` | Yes | Gmail address used to send contact and quote enquiry emails |
| `MAIL_PASS` | Yes | 16-character Gmail App Password (no spaces) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name for blog and CMS uploads |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `SUPABASE_DB_PASSWORD` | Local CLI only | Database password used by the Supabase CLI for `db push` |
| `MCP_API_TOKEN` | Optional | Static fallback MCP Bearer token with full scopes when the Supabase MCP token tables are not installed; prefer tokens created in `/cms/mcp` |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL for metadata, sitemap, and robots, e.g. `https://maziofweb3.online` |
| `SUPABASE_STORAGE_LIMIT_BYTES` | Optional | Storage budget used by the CMS dashboard usage card; defaults to `1073741824` (1 GiB free tier) |

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `NEXTAUTH_SECRET`, `MAIL_PASS`, or Cloudinary secrets with a `NEXT_PUBLIC_` prefix.

## CMS

After signing in at `/cms/login`, the workspace provides:

- `/cms` - overview dashboard
- `/cms/hero` - homepage hero, typewriter text, CTA buttons, profile image, and tech stack
- `/cms/about` - bio, profile image, skills, experience, and education
- `/cms/projects` - projects, images, tags, source, and live links
- `/cms/blog` - full-screen blog studio
- `/cms/contact` - contact details and social links
- `/cms/quote` - estimate services, tiers, add-ons, USD ranges, disclaimer and enquiry copy
- `/cms/tip` - tip page copy, wallet address, tokens, and QR image
- `/cms/mcp` - MCP agent tokens, scopes, client connection snippets, tool catalog and audit log
- `/cms/site` - navbar items, right-side background image, fallback brand image, and footer settings

The dashboard also shows Supabase Storage usage (used, remaining and per-bucket totals) and links to the public `/quote` and `/tip_me` pages. The navbar header icon mirrors the Hero profile image; the Site brand image is only a fallback.

CMS pages use a dedicated dark dashboard shell with no public navbar, footer, or animated background. Saves stay on the current page with a status toast. The CMS is protected by NextAuth; public content reads are exposed through server-only API routes, while all CMS write requests require an authenticated session.

### Blog Authoring

The Blog Studio saves articles to Supabase in the exact order shown in the sidebar, and that order is used on the public `/blog` listing. Drafts remain hidden publicly. Deleting a post moves it to Trash first (with confirmation); restore puts it back at its original position, and permanent delete or empty trash is also confirmation-gated and only persists when you save. The editor guide is collapsed by default.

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

**Images**

Insert images with the Media Library or plain Markdown; they render inline in the article flow with centered media and captions. Use italic text under an image for a caption:

```markdown
## Pick a free model

![Terminal listing free models](/blog/terminal-free-models.png)

*The free models available on my machine.*
```

**Section IDs**

Every H2-H4 heading starts a section. Give a section a stable anchor ID with heading attributes:

```markdown
## Pick a free model {#pick-a-free-model}

## Extra notes {#extra-notes}
```

A plain `## Heading` receives an automatic slug ID. The CMS **Sections & anchors** panel detects every section, lets you edit its ID, and can insert an identified heading at the cursor. The published article renders each section with that `id` for deep links.

**Table of Contents and reading progress**

Published articles build a sticky Table of Contents from the H2-H4 sections, highlight the section currently in view, and show a reading progress bar at the top of the page. The sidebar appears only when the empty right margin can fit it without narrowing the article, and stays hidden on smaller screens. In **Settings & Cover → Reading tools**, each post can turn the Table of Contents and progress bar on or off; both default to on. The CMS Live Preview shows the same controls inside the preview pane.

### Local article files

The repository keeps editable copies of the built-in articles in `content/blog/*.md`. `lib/blog-content.ts` is the generated fallback used by the app and seed script. After editing a local Markdown article, regenerate the fallback:

```bash
node scripts/generate-blog-content.mjs
```

At runtime, Supabase stores the live blog content. Use `/cms/blog` to edit live posts.

## MCP Agent Access

The app exposes an MCP server at `/api/mcp` (production: `https://maziofweb3.online/api/mcp`). It uses stateless Streamable HTTP JSON-RPC (`POST`), supports the `2025-06-18`, `2025-03-26` and `2024-11-05` protocol versions, and offers tools, resources and prompts without OAuth.

**Public read-only access (no token):** Any MCP client can connect with just the URL. Without an `Authorization` header, `tools/list` only exposes read tools and the server returns public page content and **published** blog posts only. Access is limited by an explicit public tool and section allowlist: CMS/admin routes, token/audit tables, drafts, trash, prompts and all write tools are never exposed anonymously (and are still scope-checked when a token is present):

- `get_cms_overview`, `list_sections`, `get_section`
- `list_blogs`, `get_blog_post`
- Resources: `portfolio://cms/section/{section}` and `portfolio://blog/{slug}`

Drafts, trash, prompts and every write tool require a token.

**Authenticated access (writes and full CMS):** Create a token in `/cms/mcp`, choose scopes (`blog:read`, `blog:write`, `cms:read`, `cms:write`, `mcp:admin`), and send it as `Authorization: Bearer mz_mcp_...`. Tokens are hashed in Supabase, can be revoked at any time, and write tools available to an agent are filtered by its scopes. Authenticated tool calls are recorded in the audit log. With `blog:write` an agent can create, update, reorder, trash, restore and publish posts, and with `cms:write` it can update page sections (`get_section` before `update_section`).

Apply `supabase/migrations/20261225000000_add_mcp_tables.sql` to create `mcp_tokens` and `mcp_audit_log` before creating tokens from the CMS. Until then, an optional `MCP_API_TOKEN` environment variable can be used as a full-scope static token.

All `/cms/**` pages and `/api/cms/**` routes require an authenticated NextAuth admin session. Only the public MCP read allowlist above is accessible without a token; drafts, trash, prompts, audit logs, token management and every write operation are gated.

Public-only client example (no credentials):

```json
{
  "mcp": {
    "servers": {
      "portfolio-cms": {
        "type": "remote",
        "url": "https://maziofweb3.online/api/mcp",
        "oauth": false,
        "protocol": "legacy"
      }
    }
  }
}
```

Quick public check:

```bash
curl -s https://maziofweb3.online/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_blogs","arguments":{}}}'
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run seed-content` | Seed missing Supabase content sections, default articles, quote defaults and safe content migrations |
| `npm run setup-admin` | Create the CMS admin user from `ADMIN_EMAIL` and `ADMIN_PASSWORD` |
| `npm run test-mail` | Verify Gmail SMTP login and print actionable 535-5.7.8 App Password fix steps |

## Project Structure

```text
app/
  api/                    NextAuth, CMS, MCP server, contact email, quote email, storage and receipt routes
  blog/                   Public blog listing and article pages
  quote/                  Public estimate builder and enquiry form
  cms/(workspace)/        Authenticated CMS dashboard pages
  cms/login/              CMS login page
  about/ contact/ projects/ tip_me/
  globals.css             Theme, markdown, steps, tabs and contact-editor styles
  sitemap.ts robots.ts    Generated SEO routes
components/
  cms/                    CMS shell, primitives, and shared hooks
  ui/                     shadcn/ui components
  blog-*.tsx              Tabs, steps, builders, guide, and media library
  blog-article.tsx        Public article renderer with section anchors
  contact-message-editor.tsx  TipTap rich-text contact editor with attachments
  markdown-content.tsx
  code-block.tsx
content/blog/             Local Markdown copies of built-in articles
lib/
  db/                     Supabase content and admin queries
  mcp/                    MCP catalog, scoped tool handlers, token hashing and audit helpers
  validation/             Zod content schemas
  blog-sections.ts        Markdown section and heading-attribute parser
  remark-blog-tabs.ts     Tabs and steps remark transforms
  seo.ts                  Site metadata constants and URL helpers
  content-defaults.ts     Fallback content
  contact-attachments.ts  Contact attachment limits, types and formatting helpers
  contact-email.ts        Contact HTML sanitizer and formatted email builders
supabase/migrations/      Postgres schema, RLS setup, and default section seeds
scripts/                  Admin setup, content seeding, mail diagnostics and blog generation
```

## Supabase Notes

- `supabase/migrations/` creates `admin_users` and `content_sections`.
- Both tables have RLS enabled with no anon or authenticated policies; public API access to the tables is revoked.
- The app reads and writes through server-only routes using the service role key, which bypasses RLS.
- The `content_sections` table stores one JSONB row per section: `hero`, `about`, `contact`, `projects`, `blog`, `site`, `tip`, and `quote`. Apply all migrations before saving the Quote page in the CMS.
- `20261225000000_add_mcp_tables.sql` adds `mcp_tokens` and `mcp_audit_log`, both with RLS enabled and no anon/authenticated policies. Apply it in Supabase to enable `/cms/mcp` token creation and audit logging.
- Supabase free-tier projects can pause after inactivity. Open the Supabase dashboard periodically or upgrade the project to keep the site and CMS available.

## Payments and Nestuge

The `/quote` page is an estimate and enquiry flow only: visitors choose services, tiers and add-ons, see a transparent USD range with an itemized breakdown, and email the selected scope. No payment is collected upfront.

If you later want to accept deposits, invoices or client checkout, integrate [Nestuge](https://nestuge.com/). Its integration/API docs are at [https://nestuge.com/integrations#api](https://nestuge.com/integrations#api). Nestuge is optional and is not required for the quote enquiry or any other portfolio feature to work.

The older `/tip_me` support page is still available and CMS-managed under `/cms/tip`. If you do not want to show it, remove the "Tip Me" link from the navigation in `/cms/site` or hide the route in your own deployment.

## Email diagnostics

Contact and quote enquiries use Gmail SMTP via Nodemailer. Verify credentials at any time:

```bash
npm run test-mail
```

If Gmail returns `535-5.7.8 Username and Password not accepted`, the code is reaching Gmail but the App Password is invalid or expired. Fix it by enabling 2-Step Verification, creating a new 16-character App Password at `https://myaccount.google.com/apppasswords`, updating `MAIL_PASS` in `.env` (the mailer strips any spaces copied from Google), and updating the `MAIL_PASS` and `MAIL_USER` production variables in Vercel before redeploying. Then run `npm run test-mail` again.

Contact-form messages support rich-text formatting and attached images/documents. The API sanitizes submitted HTML with an allowlist, drops unsafe links/remote images, embeds supported images inline via `cid:`, attaches documents, and attaches a readable plain-text fallback. Vercel serverless request limits apply, so the form caps attachments at 4 files and 3.5 MB total; larger media or video would need a separate Cloudinary/Supabase upload flow.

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
