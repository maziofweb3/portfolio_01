-- Allow the CMS-managed quote / estimate page to be stored alongside the
-- other public page sections.

alter table public.content_sections
  drop constraint if exists content_sections_section_check;

alter table public.content_sections
  add constraint content_sections_section_check
  check (
    section in (
      'hero',
      'about',
      'contact',
      'projects',
      'blog',
      'site',
      'tip',
      'quote'
    )
  );
