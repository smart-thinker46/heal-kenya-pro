CREATE TABLE IF NOT EXISTS license_request_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES license_requests(id) ON DELETE CASCADE,
  sender_user_id UUID REFERENCES site_users(id) ON DELETE SET NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('user', 'admin')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_license_request_messages_request_created
  ON license_request_messages (request_id, created_at ASC);

