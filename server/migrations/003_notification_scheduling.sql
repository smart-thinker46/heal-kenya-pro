ALTER TABLE user_notifications
ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;

UPDATE user_notifications
SET scheduled_at = created_at
WHERE scheduled_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_user_notifications_scheduled_at ON user_notifications (scheduled_at DESC);
