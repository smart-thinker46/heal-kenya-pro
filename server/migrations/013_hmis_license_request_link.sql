ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS issued_to_user_id UUID REFERENCES site_users(id) ON DELETE SET NULL;

ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS license_request_id UUID REFERENCES license_requests(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_hmis_licenses_issued_to_user ON hmis_licenses (issued_to_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hmis_licenses_request ON hmis_licenses (license_request_id);

