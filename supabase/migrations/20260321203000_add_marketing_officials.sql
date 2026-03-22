-- Add editable organization officials list to marketing_settings.
-- Stored as JSONB array to keep schema simple while supporting multiple officials.

alter table if exists public.marketing_settings
  add column if not exists officials jsonb not null default '[]'::jsonb;

-- Seed a default official if list is still empty.
update public.marketing_settings
set officials = jsonb_build_array(
  jsonb_build_object(
    'id', 'founder',
    'name', 'Almalick',
    'position', 'Founder & CEO',
    'imageUrl', '/Almalick.png',
    'bio', 'Building secure, Kenya-ready healthcare software across MediLink App and MediLink HMIS.'
  )
)
where id = 1
  and (officials = '[]'::jsonb);

