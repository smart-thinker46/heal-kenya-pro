-- Backfill existing auth users into site_users (safe to re-run)
INSERT INTO public.site_users (id, email, first_name, last_name, phone, occupation, is_admin, created_at, updated_at)
SELECT
  u.id,
  u.email,
  NULLIF(u.raw_user_meta_data->>'first_name', ''),
  NULLIF(u.raw_user_meta_data->>'last_name', ''),
  NULLIF(u.raw_user_meta_data->>'phone', ''),
  NULLIF(u.raw_user_meta_data->>'occupation', ''),
  CASE WHEN u.email ILIKE '%@medilink.co.ke' THEN true ELSE false END,
  COALESCE(u.created_at, now()),
  now()
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.site_users s WHERE s.id = u.id
);
