-- Admin dashboard support tables + RLS

-- Site users table (backed by auth.users)
CREATE TABLE IF NOT EXISTS public.site_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  occupation TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS site_users_email_idx ON public.site_users (email);

ALTER TABLE public.site_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own site profile" ON public.site_users;
CREATE POLICY "Users can read own site profile"
ON public.site_users
FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_marketing_admin());

DROP POLICY IF EXISTS "Admins can read site users" ON public.site_users;
CREATE POLICY "Admins can read site users"
ON public.site_users
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

DROP POLICY IF EXISTS "Admins can update site users" ON public.site_users;
CREATE POLICY "Admins can update site users"
ON public.site_users
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

-- Keep updated_at fresh for site_users
CREATE OR REPLACE FUNCTION public.update_site_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_site_users_updated_at ON public.site_users;
CREATE TRIGGER update_site_users_updated_at
BEFORE UPDATE ON public.site_users
FOR EACH ROW
EXECUTE FUNCTION public.update_site_users_updated_at();

-- Auto-create site_users row on signup
CREATE OR REPLACE FUNCTION public.handle_new_site_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.site_users (id, email, first_name, last_name, phone, occupation, is_admin)
  VALUES (
    NEW.id,
    NEW.email,
    NULLIF(NEW.raw_user_meta_data->>'first_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'last_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    NULLIF(NEW.raw_user_meta_data->>'occupation', ''),
    CASE WHEN NEW.email ILIKE '%@medilink.co.ke' THEN true ELSE false END
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    first_name = COALESCE(EXCLUDED.first_name, public.site_users.first_name),
    last_name = COALESCE(EXCLUDED.last_name, public.site_users.last_name),
    phone = COALESCE(EXCLUDED.phone, public.site_users.phone),
    occupation = COALESCE(EXCLUDED.occupation, public.site_users.occupation);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_site_user();

-- Demo requests: add admin fields + tighten access
ALTER TABLE public.demo_requests
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS admin_note TEXT;

DROP POLICY IF EXISTS "Authenticated users can view demo requests" ON public.demo_requests;
CREATE POLICY "Marketing admins can view demo requests"
ON public.demo_requests
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

CREATE POLICY "Marketing admins can update demo requests"
ON public.demo_requests
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can delete demo requests"
ON public.demo_requests
FOR DELETE
TO authenticated
USING (public.is_marketing_admin());

-- Blog posts: restrict management to admins
DROP POLICY IF EXISTS "Authenticated users can insert blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Authenticated users can update blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Authenticated users can delete blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Authenticated users can read all blog posts" ON public.blog_posts;

CREATE POLICY "Marketing admins can insert blog posts"
ON public.blog_posts
FOR INSERT
TO authenticated
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can update blog posts"
ON public.blog_posts
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can delete blog posts"
ON public.blog_posts
FOR DELETE
TO authenticated
USING (public.is_marketing_admin());

CREATE POLICY "Marketing admins can read all blog posts"
ON public.blog_posts
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

-- Page events (analytics)
CREATE TABLE IF NOT EXISTS public.page_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS page_events_created_at_idx ON public.page_events (created_at DESC);
CREATE INDEX IF NOT EXISTS page_events_path_idx ON public.page_events (path);

ALTER TABLE public.page_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert page events"
ON public.page_events
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Marketing admins can read page events"
ON public.page_events
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

-- Admin email queue
CREATE TABLE IF NOT EXISTS public.admin_email_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audience TEXT NOT NULL CHECK (audience IN ('single', 'all')),
  to_email TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('draft', 'queued', 'sent', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  sent_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT
);

ALTER TABLE public.admin_email_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Marketing admins can read email messages"
ON public.admin_email_messages
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

CREATE POLICY "Marketing admins can insert email messages"
ON public.admin_email_messages
FOR INSERT
TO authenticated
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can update email messages"
ON public.admin_email_messages
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can delete email messages"
ON public.admin_email_messages
FOR DELETE
TO authenticated
USING (public.is_marketing_admin());
