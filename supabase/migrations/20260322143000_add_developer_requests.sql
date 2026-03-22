-- Developer access requests
CREATE TABLE IF NOT EXISTS public.developer_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT NOT NULL,
  role TEXT,
  use_case TEXT,
  integration_type TEXT,
  expected_volume TEXT,
  timeline TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.developer_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit developer request"
ON public.developer_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Marketing admins can view developer requests"
ON public.developer_requests
FOR SELECT
TO authenticated
USING (public.is_marketing_admin());

CREATE POLICY "Marketing admins can update developer requests"
ON public.developer_requests
FOR UPDATE
TO authenticated
USING (public.is_marketing_admin())
WITH CHECK (public.is_marketing_admin());

CREATE POLICY "Marketing admins can delete developer requests"
ON public.developer_requests
FOR DELETE
TO authenticated
USING (public.is_marketing_admin());
