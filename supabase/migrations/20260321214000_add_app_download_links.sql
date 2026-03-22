-- Allow admin to manage app store download URLs from the dashboard.

alter table if exists public.marketing_settings
  add column if not exists app_android_url text,
  add column if not exists app_ios_url text;

