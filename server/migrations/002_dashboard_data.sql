CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'all',
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES site_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON announcements (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications (user_id, created_at DESC);

INSERT INTO announcements (title, body, audience, pinned)
VALUES
  ('MediLink HMIS rollout', 'We are onboarding new county facilities. Contact us for a tailored rollout plan.', 'all', TRUE),
  ('Pharmacy integrations', 'New pharmacy modules now support smart barcode inventory flows.', 'all', FALSE),
  ('Partner program', 'We are accepting referrals from accredited partners. Apply in the Developers Portal.', 'all', FALSE)
ON CONFLICT DO NOTHING;
