CREATE TABLE IF NOT EXISTS faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_faqs_active_order ON faqs (is_active, order_index, created_at DESC);

INSERT INTO faqs (question, answer, order_index, is_active)
VALUES
  ('Is the MediLink App free for patients?', 'Yes. Patients can search, book, and manage their care for free. Payment applies only to paid services or consultations.', 1, TRUE),
  ('How does MediLink HMIS onboarding work?', 'We run a short discovery, migrate existing data where needed, train staff, and go live in phases to avoid disruption.', 2, TRUE),
  ('Do you support Kenyan compliance requirements?', 'Yes. We follow role-based access, audit trails, and encryption to protect sensitive records while aligning with local workflows.', 3, TRUE),
  ('Can pharmacies use the smart barcode POS?', 'Yes. The POS supports barcode scanning, inventory tracking, and optional smart suggestions that improve over time.', 4, TRUE),
  ('Can we integrate our existing systems?', 'Yes. The Developers Portal provides API access for verified organizations to integrate referrals, appointments, and inventory.', 5, TRUE),
  ('How fast can we go live?', 'Small clinics can go live in days. Larger facilities typically launch within 2-6 weeks depending on data and training needs.', 6, TRUE)
ON CONFLICT DO NOTHING;
