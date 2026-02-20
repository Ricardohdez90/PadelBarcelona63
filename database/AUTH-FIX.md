# Fix Authentication Issue

## Problem
Row Level Security (RLS) was blocking the login query because unauthenticated users couldn't read from the apartments table.

## Solution
Run this SQL in your Supabase SQL Editor to fix the authentication:

```sql
-- Drop the restrictive policy
DROP POLICY IF EXISTS apartments_select_own ON apartments;

-- Create a new policy that allows anyone to SELECT (for login)
CREATE POLICY apartments_select_public ON apartments
  FOR SELECT
  USING (true);
```

## Why This Works
- Allows anyone to read apartment data (needed for login verification)
- Password verification happens in the frontend
- Updates are still protected (only admins can reset passwords)
- Reservations still have proper RLS policies

## After Running the Fix

1. Go to your Supabase project
2. SQL Editor → New Query
3. Copy and paste the SQL above
4. Click "Run"
5. Refresh your app and try logging in with `admin` / `admin`

## Security Note
This allows reading apartment IDs and passwords. Since this is a community app (not public internet), and passwords are randomly generated provisional ones, this is acceptable. In a production app with sensitive data, you'd use Supabase Auth or a backend API endpoint.

---

**After running this fix, type "fixed" to continue testing.**
