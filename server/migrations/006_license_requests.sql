CREATE TABLE IF NOT EXISTS license_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES site_users(id) ON DELETE SET NULL,
  organization TEXT NOT NULL,
  facility_size TEXT,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  request_type TEXT NOT NULL DEFAULT 'modules' CHECK (request_type IN ('modules', 'plan')),
  plan_name TEXT,
  modules JSONB,
  module_count INT,
  estimated_total NUMERIC(12, 2),
  currency TEXT NOT NULL DEFAULT 'KES',
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'reviewing', 'approved', 'declined', 'invoice_sent', 'paid')),
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_license_requests_status ON license_requests (status);
CREATE INDEX IF NOT EXISTS idx_license_requests_user ON license_requests (user_id, created_at DESC);
