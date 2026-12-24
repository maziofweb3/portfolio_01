# About Me

> _"A normal life is boring."_

---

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

---

[**View My Portfolio**](https://somtochukwu-k.vercel.app/)

# Portfolio Website with CMS

A modern, dynamic portfolio website with a built-in Content Management System (CMS) for easy content updates without code changes.

## 🚀 Features

- **Dynamic Content Management**: Update all content through a web interface
- **Media Management**: Upload and manage images, videos, and documents
- **Secure Authentication**: Protected admin access with NextAuth.js
- **Instant Updates**: Changes go live immediately without deployment
- **Responsive Design**: Works perfectly on all devices
- **SEO Optimized**: Dynamic meta tags and structured data

## 🛠️ Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase (Postgres + RLS), `@supabase/supabase-js`
- **Authentication**: NextAuth.js with JWT (credentials stored in `admin_users`)
- **Media Storage**: Cloudinary CDN
- **UI Components**: shadcn/ui
- **Animations**: Framer Motion

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account and project (or the Supabase CLI)
- Cloudinary account
- Gmail account with an app password for contact/receipt mail
- Basic understanding of React/Next.js

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd portfolio_01
   ```

2. **Install dependencies and configure environment**
   ```bash
   npm install --legacy-peer-deps
   cp .env.example .env
   # Fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXTAUTH_*,
   # ADMIN_EMAIL, ADMIN_PASSWORD, MAIL_*, and CLOUDINARY_* in .env
   ```

3. **Create the database schema**
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```

4. **Seed the CMS admin user**
   ```bash
   npm run setup-admin
   ```

5. **Run the app**
   ```bash
   npm run dev
   ```

### Optional performance checks

```bash
npm run typecheck
npm run lint
npm run build
```

### Supabase notes

- `supabase/migrations/` contains the schema for `admin_users` and
  `content_sections`. Both tables have RLS enabled with no public policies;
  the app reads and writes through server-only API routes using the service
  role key.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix.
- Supabase free-tier projects pause after about a week of inactivity; open the
  dashboard or upgrade to keep the CMS and API routes available.
