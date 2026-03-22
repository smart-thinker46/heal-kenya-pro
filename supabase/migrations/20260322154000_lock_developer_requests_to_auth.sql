-- Require authenticated users for developer requests
ALTER TABLE public.developer_requests
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS developer_requests_user_id_idx ON public.developer_requests (user_id);

DROP POLICY IF EXISTS "Anyone can submit developer request" ON public.developer_requests;

CREATE POLICY "Authenticated users can submit developer request"
ON public.developer_requests
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
