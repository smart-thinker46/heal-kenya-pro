ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS facility_location TEXT;

