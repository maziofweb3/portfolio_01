-- Allow every public page (blog, site chrome, tip page) to be stored in
-- content_sections alongside the original four sections.

alter table public.content_sections
  drop constraint if exists content_sections_section_check;

alter table public.content_sections
  add constraint content_sections_section_check
  check (section in ('hero', 'about', 'contact', 'projects', 'blog', 'site', 'tip'));

-- Seed the newly supported sections with their current defaults. Existing rows
-- are kept so CMS edits are never overwritten by a migration.
insert into public.content_sections (section, content)
values
  (
    'site',
    '{
      "brandName": "Somtochukwu",
      "brandImage": {
        "url": "/maziofweb3.webp",
        "alt": "Somtochukwu",
        "type": "image",
        "filename": "maziofweb3.webp"
      },
      "navItems": [
        { "name": "Home", "path": "/" },
        { "name": "Blog", "path": "/blog" },
        { "name": "Projects", "path": "/projects" },
        { "name": "About", "path": "/about" },
        { "name": "Contact", "path": "/contact" },
        { "name": "Tip Me", "path": "/tip_me" }
      ],
      "footerText": "SOMTOCHUKWU - ALL RIGHTS RESERVED",
      "footerSourceLabel": "[SOURCE]",
      "footerSourceUrl": "https://github.com/soomtochukwu/Portfolio"
    }'::jsonb
  ),
  (
    'tip',
    '{
      "title": "Support My Work with a Tip",
      "description": "If you love my work and want to support me, consider sending a small crypto tip. Thanks!",
      "cardTitle": "Send a Crypto Tip",
      "cardDescription": "Connect your wallet and send ETH directly to my address",
      "walletAddress": "0x8a371e00cd51E2BE005B86EF73C5Ee9Ef6d23FeB",
      "acceptedTokens": ["ETH"],
      "note": "Thank you for supporting my work."
    }'::jsonb
  )
on conflict (section) do nothing;

-- Note: the "blog" section is seeded by `npm run seed-content` (or falls back
-- to the built-in default articles when absent) so the long-form markdown lives
-- in one place: lib/blog-content.ts.
