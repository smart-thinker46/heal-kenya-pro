CREATE TABLE IF NOT EXISTS recurring_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT,
  type TEXT,
  audience TEXT NOT NULL CHECK (audience IN ('all', 'role', 'list')),
  role TEXT,
  emails TEXT[],
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  day_of_week INT,
  day_of_month INT,
  time_of_day TEXT NOT NULL,
  next_run_at TIMESTAMPTZ NOT NULL,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_recurring_notifications_next_run ON recurring_notifications (next_run_at);
