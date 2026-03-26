ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS facility_location TEXT;

ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS license_key_enc TEXT;

ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS issued_to_user_id UUID REFERENCES site_users(id) ON DELETE SET NULL;

ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS license_request_id UUID REFERENCES license_requests(id) ON DELETE SET NULL;

