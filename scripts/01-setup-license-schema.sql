-- Create company_list table
CREATE TABLE IF NOT EXISTS company_list (
  id BIGSERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL UNIQUE,
  frekuensi INT DEFAULT 1,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create license_codes table with auto-generated hash
CREATE TABLE IF NOT EXISTS license_codes (
  id BIGSERIAL PRIMARY KEY,
  codes VARCHAR(64) UNIQUE NOT NULL,
  company_id BIGINT NOT NULL REFERENCES company_list(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  date_created TIMESTAMPTZ DEFAULT NOW(),
  date_activated TIMESTAMPTZ,
  ip_v4 INET,
  UNIQUE(id, company_id)
);

-- Function to generate 64-character random hash
CREATE OR REPLACE FUNCTION generate_license_code()
RETURNS VARCHAR AS $$
  SELECT ENCODE(SHA256(
    (RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT || gen_random_uuid()::TEXT)::BYTEA
  ), 'hex');
$$ LANGUAGE SQL;

-- Trigger to auto-generate license code on insert
CREATE OR REPLACE FUNCTION set_license_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.codes IS NULL THEN
    NEW.codes := generate_license_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER license_codes_generate_code
BEFORE INSERT ON license_codes
FOR EACH ROW
EXECUTE FUNCTION set_license_code();

-- Enable RLS
ALTER TABLE license_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_list ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow public validation checks (read-only specific fields)
CREATE POLICY "Allow license validation" ON license_codes
  FOR SELECT USING (
    status = 'active'
  );

CREATE POLICY "Allow company lookup" ON company_list
  FOR SELECT USING (
    status = 'active'
  );
