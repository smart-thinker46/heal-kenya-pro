-- Organization verification + API key issuance tracking
ALTER TABLE public.developer_requests
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approval_note TEXT,
  ADD COLUMN IF NOT EXISTS key_status TEXT NOT NULL DEFAULT 'not_issued',
  ADD COLUMN IF NOT EXISTS key_ref TEXT,
  ADD COLUMN IF NOT EXISTS key_issued_at TIMESTAMP WITH TIME ZONE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'developer_requests_key_status_check'
  ) THEN
    ALTER TABLE public.developer_requests
      ADD CONSTRAINT developer_requests_key_status_check
      CHECK (key_status IN ('not_issued', 'issued', 'revoked'));
  END IF;
END $$;
