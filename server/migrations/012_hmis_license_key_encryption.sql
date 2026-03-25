ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS license_key_enc TEXT;

