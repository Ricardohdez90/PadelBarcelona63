-- ============================================
-- FIX: Allow authentication queries
-- ============================================
-- This allows anyone to read from apartments table for login purposes
-- Run this in your Supabase SQL Editor

-- Drop the restrictive policy
DROP POLICY IF EXISTS apartments_select_own ON apartments;

-- Create a new policy that allows anyone to SELECT (for login)
-- but still protects updates
CREATE POLICY apartments_select_public ON apartments
  FOR SELECT
  USING (true);

-- Keep the update policy (only admins can update)
-- This should already exist from setup.sql
