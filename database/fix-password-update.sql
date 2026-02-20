-- ============================================
-- FIX: Allow admins to update passwords
-- ============================================
-- Run this in your Supabase SQL Editor

-- First check if the update policy exists
SELECT * FROM pg_policies WHERE tablename = 'apartments' AND policyname = 'apartments_update_admin';

-- Drop existing update policy if it exists
DROP POLICY IF EXISTS apartments_update_admin ON apartments;

-- Create a permissive update policy (suitable for internal app)
-- Since we're not using Supabase Auth JWT, allow all updates
CREATE POLICY apartments_update_public ON apartments
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Verify the policy was created
SELECT * FROM pg_policies WHERE tablename = 'apartments' AND policyname = 'apartments_update_public';
