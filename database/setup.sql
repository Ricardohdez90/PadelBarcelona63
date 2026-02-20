-- ============================================
-- Padel Court Reservation System - Database Setup
-- ============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. APARTMENTS TABLE
-- ============================================

CREATE TABLE apartments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  apartment_id TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'neighbor' CHECK (role IN ('neighbor', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX idx_apartments_apartment_id ON apartments(apartment_id);
CREATE INDEX idx_apartments_role ON apartments(role);

-- ============================================
-- 2. RESERVATIONS TABLE
-- ============================================

CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  apartment_id TEXT NOT NULL REFERENCES apartments(apartment_id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  week_start_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_time_range CHECK (end_time > start_time),
  CONSTRAINT valid_duration CHECK (end_time - start_time = INTERVAL '1 hour'),
  CONSTRAINT unique_slot UNIQUE (start_time, end_time)
);

-- Create indexes for performance
CREATE INDEX idx_reservations_apartment_id ON reservations(apartment_id);
CREATE INDEX idx_reservations_week ON reservations(week_start_date);
CREATE INDEX idx_reservations_time ON reservations(start_time, end_time);

-- ============================================
-- 3. SEED ADMIN ACCOUNT
-- ============================================

INSERT INTO apartments (apartment_id, password, role)
VALUES ('admin', 'admin', 'admin');

-- ============================================
-- 4. SEED 448 APARTMENTS (8 buildings × 7 floors × 8 apartments)
-- ============================================

DO $$
DECLARE
  building CHAR(1);
  floor INT;
  apt CHAR(1);
  apt_id TEXT;
  random_pass TEXT;
BEGIN
  -- Loop through buildings A-H
  FOR building IN SELECT unnest(ARRAY['A','B','C','D','E','F','G','H']) LOOP
    -- Loop through floors 1-7
    FOR floor IN 1..7 LOOP
      -- Loop through apartments A-H
      FOR apt IN SELECT unnest(ARRAY['A','B','C','D','E','F','G','H']) LOOP
        -- Generate apartment ID: "Esc A 1A"
        apt_id := 'Esc ' || building || ' ' || floor || apt;
        
        -- Generate random 8-char password (simple version)
        random_pass := substring(md5(random()::text) from 1 for 8);
        
        -- Insert apartment
        INSERT INTO apartments (apartment_id, password, role)
        VALUES (apt_id, random_pass, 'neighbor');
      END LOOP;
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- 5. POSTGRESQL FUNCTIONS
-- ============================================

-- Function: Check if apartment has active reservation
CREATE OR REPLACE FUNCTION check_active_reservation(apt_id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM reservations
    WHERE apartment_id = apt_id
    AND end_time > NOW()
  );
END;
$$ LANGUAGE plpgsql;

-- Function: Check if date is in current week (Monday-Sunday)
CREATE OR REPLACE FUNCTION is_current_week(check_date DATE)
RETURNS BOOLEAN AS $$
DECLARE
  week_start DATE;
  week_end DATE;
BEGIN
  -- Get Monday of current week
  week_start := DATE_TRUNC('week', CURRENT_DATE AT TIME ZONE 'Europe/Madrid')::DATE + INTERVAL '0 days';
  week_end := week_start + INTERVAL '6 days';
  
  RETURN check_date BETWEEN week_start AND week_end;
END;
$$ LANGUAGE plpgsql;

-- Function: Get current week start (Monday)
CREATE OR REPLACE FUNCTION get_current_week_start()
RETURNS DATE AS $$
BEGIN
  RETURN DATE_TRUNC('week', CURRENT_DATE AT TIME ZONE 'Europe/Madrid')::DATE + INTERVAL '0 days';
END;
$$ LANGUAGE plpgsql;

-- Function: Clean old reservations (to be run weekly)
CREATE OR REPLACE FUNCTION clean_old_reservations()
RETURNS VOID AS $$
DECLARE
  current_week_start DATE;
BEGIN
  current_week_start := get_current_week_start();
  
  -- Delete reservations older than current week
  DELETE FROM reservations
  WHERE week_start_date < current_week_start;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on apartments table
ALTER TABLE apartments ENABLE ROW LEVEL SECURITY;

-- Policy: Allow everyone to read apartments (needed for login authentication)
CREATE POLICY apartments_select_public ON apartments
  FOR SELECT
  USING (true);

-- Policy: Allow updating apartments (password reset by admin)
CREATE POLICY apartments_update_public ON apartments
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Enable RLS on reservations table
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can view all reservations (needed for calendar display)
CREATE POLICY reservations_select_all ON reservations
  FOR SELECT
  USING (true);

-- Policy: Allow inserting reservations (frontend validates apartment_id)
CREATE POLICY reservations_insert_public ON reservations
  FOR INSERT
  WITH CHECK (true);

-- Policy: Allow deleting reservations
CREATE POLICY reservations_delete_public ON reservations
  FOR DELETE
  USING (true);

-- Policy: Allow updating reservations
CREATE POLICY reservations_update_public ON reservations
  FOR UPDATE
  USING (true);

-- ============================================
-- 7. VERIFICATION QUERIES
-- ============================================

-- Count apartments (should be 449: 1 admin + 448 neighbors)
-- SELECT COUNT(*) FROM apartments;

-- Check admin account exists
-- SELECT * FROM apartments WHERE role = 'admin';

-- View sample apartments
-- SELECT * FROM apartments WHERE role = 'neighbor' LIMIT 10;

-- ============================================
-- SETUP COMPLETE
-- ============================================
