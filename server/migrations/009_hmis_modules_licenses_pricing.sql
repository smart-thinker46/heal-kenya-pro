CREATE TABLE IF NOT EXISTS hmis_modules (
  id INT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'CORE',
  price_kes INT NOT NULL DEFAULT 1000,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_hmis_modules_active_sort ON hmis_modules (active, sort_order);

CREATE TABLE IF NOT EXISTS hmis_pricing_plans (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_kes INT,
  billing_period TEXT NOT NULL DEFAULT 'month',
  description TEXT,
  features JSONB,
  highlight BOOLEAN NOT NULL DEFAULT FALSE,
  enterprise BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_hmis_pricing_plans_active_sort ON hmis_pricing_plans (active, sort_order);

CREATE TABLE IF NOT EXISTS hmis_licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_code TEXT NOT NULL UNIQUE,
  license_key_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED')),
  expires_at TIMESTAMPTZ NOT NULL,
  seat_limit INT NOT NULL DEFAULT 10,
  enabled_module_ids INT[] NOT NULL DEFAULT '{}',
  issued_to_org TEXT,
  issued_to_email TEXT,
  admin_note TEXT,
  created_by UUID REFERENCES site_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_hmis_licenses_status_expires ON hmis_licenses (status, expires_at);

CREATE TABLE IF NOT EXISTS hmis_license_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_id UUID NOT NULL REFERENCES hmis_licenses(id) ON DELETE CASCADE,
  fingerprint TEXT NOT NULL,
  label TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
  metadata JSONB,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ,
  UNIQUE (license_id, fingerprint)
);

CREATE INDEX IF NOT EXISTS idx_hmis_license_devices_license_status ON hmis_license_devices (license_id, status);

INSERT INTO hmis_pricing_plans (key, name, price_kes, billing_period, description, features, highlight, enterprise, active, sort_order)
VALUES
  ('basic', 'Basic', 0, 'month', 'Get started with essential hospital management tools at no cost.', '[]'::jsonb, FALSE, FALSE, TRUE, 1),
  ('pro', 'Pro', 9999, 'month', 'For growing hospitals that need advanced tools and integrations.', '[]'::jsonb, TRUE, FALSE, TRUE, 2),
  ('enterprise', 'Enterprise', 29999, 'month', 'For large hospitals and hospital networks requiring full power.', '[]'::jsonb, FALSE, TRUE, TRUE, 3)
ON CONFLICT (key) DO NOTHING;

INSERT INTO hmis_modules (id, key, name, category, price_kes, active, sort_order)
VALUES
  (1, 'PATIENT_REGISTRATION', 'Patient Registration', 'CLINICAL', 1200, TRUE, 1),
  (2, 'INPATIENT', 'Inpatient', 'CLINICAL', 1300, TRUE, 2),
  (4, 'APPOINTMENTS', 'Appointments', 'CLINICAL', 900, TRUE, 4),
  (5, 'BED_WARD', 'Bed & Ward', 'CLINICAL', 900, TRUE, 5),
  (6, 'EMR', 'EMR & Clinical Notes', 'CLINICAL', 1500, TRUE, 6),
  (7, 'NURSING', 'Nursing', 'CLINICAL', 1100, TRUE, 7),
  (8, 'LAB', 'Laboratory', 'CLINICAL', 1300, TRUE, 8),
  (9, 'RADIOLOGY', 'Radiology', 'CLINICAL', 1200, TRUE, 9),
  (10, 'PHARMACY', 'Pharmacy', 'CLINICAL', 1300, TRUE, 10),
  (11, 'OT', 'Operating Theatre', 'CLINICAL', 1400, TRUE, 11),
  (12, 'BLOOD_BANK', 'Blood Bank', 'CLINICAL', 1200, TRUE, 12),
  (13, 'BILLING', 'Billing', 'FINANCE', 1600, TRUE, 13),
  (14, 'INSURANCE', 'Insurance', 'FINANCE', 1400, TRUE, 14),
  (15, 'INVENTORY', 'Inventory', 'ADMIN', 1100, TRUE, 15),
  (16, 'HR', 'Human Resources', 'ADMIN', 1100, TRUE, 16),
  (17, 'DOCTOR_MANAGEMENT', 'Doctor Management', 'CLINICAL', 1000, TRUE, 17),
  (18, 'FACILITY', 'Facility Management', 'ADMIN', 1000, TRUE, 18),
  (19, 'REPORTING', 'Reporting', 'ADMIN', 1100, TRUE, 19),
  (20, 'USER_SECURITY', 'User & Security', 'ADMIN', 900, TRUE, 20),
  (21, 'TELEMEDICINE', 'Telemedicine', 'CLINICAL', 1500, TRUE, 21),
  (22, 'BLOCKCHAIN', 'Blockchain Audit', 'ADVANCED', 1600, TRUE, 22),
  (23, 'AI_ANALYTICS', 'AI Analytics', 'ADVANCED', 1600, TRUE, 23),
  (24, 'PATIENT_PORTAL', 'Patient Portal', 'CLINICAL', 1200, TRUE, 24),
  (25, 'EMERGENCY', 'Emergency', 'CLINICAL', 1400, TRUE, 25),
  (26, 'AMBULANCE', 'Ambulance', 'CLINICAL', 1200, TRUE, 26),
  (27, 'MORTUARY', 'Mortuary', 'CLINICAL', 1200, TRUE, 27),
  (28, 'QUEUE', 'Queue Management', 'CLINICAL', 900, TRUE, 28),
  (29, 'HELPDESK', 'Helpdesk', 'ADMIN', 900, TRUE, 29),
  (30, 'CANTEEN', 'Canteen', 'ADMIN', 700, TRUE, 30),
  (31, 'PATIENT_FEEDBACK', 'Patient Feedback', 'ADMIN', 700, TRUE, 31),
  (32, 'CLINICAL_RESEARCH', 'Clinical Research', 'ADVANCED', 1400, TRUE, 32),
  (33, 'QUALITY_ASSURANCE', 'Quality Assurance', 'ADVANCED', 1200, TRUE, 33),
  (34, 'EXTERNAL_INTEGRATION', 'External Integrations', 'ADMIN', 1100, TRUE, 34),
  (35, 'PHARMACY_POS', 'Pharmacy POS', 'FINANCE', 1100, TRUE, 35),
  (36, 'OUTPATIENT', 'Outpatient', 'CLINICAL', 1100, TRUE, 36),
  (37, 'MATERNITY', 'Maternity', 'CLINICAL', 1300, TRUE, 37),
  (38, 'ICU', 'ICU', 'CLINICAL', 1400, TRUE, 38),
  (39, 'FINANCIAL_ACCOUNTING', 'Financial Accounting', 'FINANCE', 1600, TRUE, 39),
  (40, 'WORKFORCE', 'Workforce Planning', 'ADMIN', 1200, TRUE, 40),
  (41, 'ICT', 'ICT & Security Operations', 'ADMIN', 1100, TRUE, 41),
  (42, 'NURSING_ADMIN', 'Nursing Admin', 'CLINICAL', 1000, TRUE, 42),
  (43, 'MEDICAL_DIRECTOR', 'Medical Director', 'CLINICAL', 1000, TRUE, 43),
  (44, 'REVENUE_CYCLE', 'Revenue Cycle', 'FINANCE', 1600, TRUE, 44),
  (45, 'COST_ACCOUNTING', 'Cost Accounting', 'FINANCE', 1400, TRUE, 45),
  (46, 'EXECUTIVE_DASHBOARD', 'Executive Dashboard', 'ADVANCED', 1500, TRUE, 46),
  (47, 'ORCHESTRATION', 'Orchestration & Automation', 'ADVANCED', 1400, TRUE, 47)
ON CONFLICT (id) DO NOTHING;

