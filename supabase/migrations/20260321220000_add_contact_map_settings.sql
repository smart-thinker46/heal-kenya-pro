-- Allow admin to manage the Contact page map location from the dashboard.

alter table if exists public.marketing_settings
  add column if not exists map_location_label text,
  add column if not exists map_embed_url text;

-- Seed defaults to match the current hardcoded Contact page map.
update public.marketing_settings
set map_location_label = coalesce(map_location_label, 'Westlands, Nairobi'),
    map_embed_url = coalesce(
      map_embed_url,
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.819039735636!2d36.8058!3d-1.2635!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f17391a19f7fd%3A0x12345!2sWestlands%2C+Nairobi!5e0!3m2!1sen!2ske!4v1'
    )
where id = 1;
