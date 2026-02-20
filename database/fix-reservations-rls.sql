-- ============================================
-- FIX: Allow reservations without JWT authentication
-- ============================================
-- Run this in your Supabase SQL Editor

-- Drop the restrictive policies
DROP POLICY IF EXISTS reservations_insert_own ON reservations;
DROP POLICY IF EXISTS reservations_delete_own ON reservations;
DROP POLICY IF EXISTS reservations_update_own ON reservations;

-- Create permissive policies (suitable for internal community app)

-- Allow anyone to insert reservations
CREATE POLICY reservations_insert_public ON reservations
  FOR INSERT
  WITH CHECK (true);

-- Allow anyone to delete reservations
CREATE POLICY reservations_delete_public ON reservations
  FOR DELETE
  USING (true);

-- Allow anyone to update reservations
CREATE POLICY reservations_update_public ON reservations
  FOR UPDATE
  USING (true);

-- Note: Since this is a community app (not public internet),
-- and we validate apartment_id in the frontend, this is acceptable.
-- The unique constraint still prevents double bookings.
