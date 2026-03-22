-- Marketing website runtime settings (hero + contact info)
-- Readable by everyone, writable only by marketing admins.

CREATE TABLE IF NOT EXISTS public.marketing_settings (
  id INTEGER PRIMARY KEY,
  hero_badge_text TEXT,
  hero_title TEXT,
  hero_title_accent TEXT,
  hero_subtitle TEXT,
  hero_description TEXT,
  hero_image_url TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_address_lines TEXT[],
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.marketing_settings ENABLE ROW LEVEL SECURITY;

-- Helper: treat your organization email domain as "admin" for marketing settings.
-- Update the domain if needed.
CREATE OR REPLACE FUNCTION public.is_marketing_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE((auth.jwt() ->> 'email') ILIKE '%@medilink.co.ke', FALSE);
$$;

-- Anyone can read website settings.
DROP POLICY IF EXISTS "Anyone can read marketing settings" ON public.marketing_settings;
CREATE POLICY "Anyone can read marketing settings"
ON public.marketing_settings
FOR SELECT
USING (true);

-- Only marketing admins can write.
DROP POLICY IF EXISTS "Marketing admins can insert marketing settings" ON public.marketing_settings;
CREATE POLICY "Marketing admins can insert marketing settings"
ON public.marketing_settings
FOR INSERT
TO authenticated
WITH CHECK (public.is_marketing_admin());

DROP POLICY IF EXISTS "Marketing admins can update marketing settings" ON public.marketing_settings;
CREATE POLICY "Marketing admins can update marketing settings"
ON public.marketing_settings
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

DROP POLICY IF EXISTS "Marketing admins can delete marketing settings" ON public.marketing_settings;
CREATE POLICY "Marketing admins can delete marketing settings"
ON public.marketing_settings
FOR DELETE
TO authenticated
USING (public.is_marketing_admin());

-- Seed singleton row (id=1). Safe to re-run.
INSERT INTO public.marketing_settings (
  id,
  hero_badge_text,
  hero_title,
  hero_title_accent,
  hero_subtitle,
  hero_description,
  contact_email,
  contact_phone,
  contact_address_lines
) VALUES (
  1,
  'MediLink Kenya: App + HMIS',
  'Transforming Healthcare in Kenya',
  'with Smart Digital Solutions',
  'One organization. Two products: the MediLink App and MediLink HMIS.',
  'Discover providers, manage appointments and prescriptions, and run facility operations end-to-end with security built in.',
  'info@medilink.co.ke',
  '+254 700 000 000',
  ARRAY['Westlands Commercial Centre, Ring Road', 'Westlands, Nairobi, Kenya']
)
ON CONFLICT (id) DO NOTHING;
