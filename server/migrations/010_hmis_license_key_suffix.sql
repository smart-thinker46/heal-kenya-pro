ALTER TABLE hmis_licenses
  ADD COLUMN IF NOT EXISTS key_suffix TEXT;

UPDATE hmis_licenses
SET key_suffix = LPAD(
  RIGHT(REGEXP_REPLACE(UPPER(facility_code), '[^A-Z0-9]', '', 'g'), 4),
  4,
  'X'
)
WHERE key_suffix IS NULL OR key_suffix = '';

ALTER TABLE hmis_licenses
  ALTER COLUMN key_suffix SET NOT NULL;

ALTER TABLE hmis_licenses
  ADD CONSTRAINT hmis_licenses_key_suffix_format
  CHECK (key_suffix ~ '^[A-Z0-9]{4}$');

