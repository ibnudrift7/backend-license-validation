-- Create company_list table
CREATE TABLE IF NOT EXISTS company_list (
  id BIGSERIAL PRIMARY KEY,
  company TEXT NOT NULL,
  frekuensi TEXT NOT NULL DEFAULT 'monthly' CHECK (frekuensi IN ('monthly', 'yearly')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create license_codes table
CREATE TABLE IF NOT EXISTS license_codes (
  id BIGSERIAL PRIMARY KEY,
  codes TEXT UNIQUE NOT NULL,
  company_id BIGINT NOT NULL REFERENCES company_list(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  date_created TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  date_activated TIMESTAMP WITH TIME ZONE,
  ip_v4 TEXT
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_license_codes_codes ON license_codes(codes);
CREATE INDEX IF NOT EXISTS idx_license_codes_company_id ON license_codes(company_id);
CREATE INDEX IF NOT EXISTS idx_license_codes_status ON license_codes(status);
CREATE INDEX IF NOT EXISTS idx_company_list_status ON company_list(status);

-- Enable Row Level Security (RLS)
ALTER TABLE company_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE license_codes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read access" ON company_list;
DROP POLICY IF EXISTS "Allow public insert access" ON company_list;
DROP POLICY IF EXISTS "Allow public update access" ON company_list;

DROP POLICY IF EXISTS "Allow public read access" ON license_codes;
DROP POLICY IF EXISTS "Allow public insert access" ON license_codes;
DROP POLICY IF EXISTS "Allow public update access" ON license_codes;

-- Create RLS policies to allow anon key access
-- Company List Policies
CREATE POLICY "Allow public read access" ON company_list
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON company_list
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access" ON company_list
  FOR UPDATE USING (true);

-- License Codes Policies
CREATE POLICY "Allow public read access" ON license_codes
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON license_codes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access" ON license_codes
  FOR UPDATE USING (true);

-- Insert sample data (optional)
INSERT INTO company_list (company, frekuensi, status) 
VALUES 
  ('Demo Company', 1, 'active'),
  ('Test Company', 2, 'active')
ON CONFLICT DO NOTHING;
