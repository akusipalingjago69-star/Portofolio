-- ==========================================
-- SUPABASE SQL SCHEMA FOR CERTIFICATES
-- ==========================================

-- Portfolio statistics: editable Development Hours (other statistics are calculated from content).
ALTER TABLE public.profile
ADD COLUMN IF NOT EXISTS dev_hours text NOT NULL DEFAULT '1200+';

-- 1. Create the certificates table
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  issuer text NOT NULL,
  issuer_logo text,
  certificate_image text,
  issue_date date,
  expiry_date date,
  credential_id text,
  credential_url text,
  skills text[] DEFAULT '{}',
  category text DEFAULT 'Certification',
  featured boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  date text -- Optional: kept for backwards compatibility with your old data
);

-- 2. Set up Row Level Security (RLS)
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- 3. Create Policy: Allow public read access (Everyone can see the certificates)
CREATE POLICY "Allow public read access"
  ON public.certificates
  FOR SELECT
  USING (true);

-- 4. Create Policy: Allow authenticated users to insert/update/delete (Admin panel)
CREATE POLICY "Allow authenticated full access"
  ON public.certificates
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 5. Trigger to automatically update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_certificates_updated_at ON public.certificates;

CREATE TRIGGER update_certificates_updated_at
BEFORE UPDATE ON public.certificates
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
