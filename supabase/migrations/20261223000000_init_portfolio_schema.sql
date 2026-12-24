-- Portfolio CMS schema
-- Two tables only: admin users for the CMS login and one JSONB row per content section.
-- All reads/writes go through the Next.js API routes using the service role key,
-- so RLS is enabled with no anon/authenticated policies (deny by default).

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_sections (
  section text primary key check (section in ('hero', 'about', 'contact', 'projects')),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists admin_users_set_updated_at on public.admin_users;
create trigger admin_users_set_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

drop trigger if exists content_sections_set_updated_at on public.content_sections;
create trigger content_sections_set_updated_at
  before update on public.content_sections
  for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.content_sections enable row level security;

-- Lock the tables down for the public API roles. The service role bypasses RLS.
revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.content_sections from anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- Seed the four content sections so the site and CMS have defaults immediately.
insert into public.content_sections (section, content)
values
  (
    'hero',
    '{
      "title": "[ MaziOfWeb3 | Somtochukwu ]",
      "subtitle": "FullStack W3B Developer",
      "description": "I build innovative web solutions with modern technologies and blockchain integration.",
      "ctaText": "View my Projects",
      "ctaLink": "/projects",
      "typeAnimationSequence": ["W3B", "W2B"]
    }'::jsonb
  ),
  (
    'about',
    '{
      "title": "About Me",
      "description": "Get to know me better",
      "bio": "Somtochukwu Kelechi Onwuajuese is a FullStack Web2 and Web3 Developer passionate about building innovative solutions at the intersection of blockchain and web technologies.",
      "skills": ["Solidity", "Next.js", "TypeScript", "Node.js", "React", "Web3"],
      "experience": [],
      "education": []
    }'::jsonb
  ),
  (
    'contact',
    '{
      "title": "Get In Touch",
      "description": "Have a question or want to work together?",
      "email": "onwuajuesesomtochukwu@gmail.com",
      "phone": "",
      "location": "",
      "availability": "",
      "socialLinks": [
        { "platform": "GitHub", "url": "https://github.com/soomtochukwu" },
        { "platform": "Twitter", "url": "https://x.com/tweetSomto" },
        { "platform": "Telegram", "url": "https://t.me/maziofweb3" }
      ]
    }'::jsonb
  ),
  (
    'projects',
    '{
      "title": "Projects",
      "description": "Some of my recent work",
      "projects": []
    }'::jsonb
  )
on conflict (section) do nothing;
