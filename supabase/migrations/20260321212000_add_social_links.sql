-- Add editable social links list to marketing_settings.
-- Stored as JSONB array so admin can manage multiple platforms.

alter table if exists public.marketing_settings
  add column if not exists social_links jsonb not null default '[]'::jsonb;

-- Seed placeholder links if empty, using the same structure the UI expects.
update public.marketing_settings
set social_links = jsonb_build_array(
  jsonb_build_object('id', 'linkedin', 'platform', 'linkedin', 'label', 'LinkedIn', 'url', '#'),
  jsonb_build_object('id', 'twitter', 'platform', 'twitter', 'label', 'X / Twitter', 'url', '#')
)
where id = 1
  and (social_links = '[]'::jsonb);

