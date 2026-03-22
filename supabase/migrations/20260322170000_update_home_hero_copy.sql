-- Update default home hero copy
UPDATE public.marketing_settings
SET
  hero_title = 'Transforming Healthcare in Kenya',
  hero_title_accent = 'with Smart Digital Solutions',
  hero_subtitle = 'One organization. Two products: the MediLink App and MediLink HMIS.',
  hero_description = 'Discover providers, manage appointments and prescriptions, and run facility operations end-to-end with security built in.',
  updated_at = now()
WHERE id = 1;
