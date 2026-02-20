# Database Setup Instructions

## Step-by-Step Guide

### 1. Open Supabase SQL Editor

1. Go to your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**

### 2. Run the Setup Script

1. Copy the entire contents of `setup.sql`
2. Paste into the SQL Editor
3. Click **Run** (or press Cmd/Ctrl + Enter)
4. ⏳ Wait ~5-10 seconds for execution

### 3. Verify Setup

Run these verification queries in the SQL Editor:

```sql
-- Should return 449 (1 admin + 448 neighbors)
SELECT COUNT(*) FROM apartments;

-- Should show admin account
SELECT * FROM apartments WHERE role = 'admin';

-- Show 10 sample neighbor apartments
SELECT apartment_id, password, role 
FROM apartments 
WHERE role = 'neighbor' 
LIMIT 10;
```

### 4. Expected Results

✅ **apartments** table created with 449 records  
✅ Admin account: `apartment_id='admin'`, `password='admin'`, `role='admin'`  
✅ 448 neighbor apartments with format `Esc [A-H] [1-7][A-H]`  
✅ **reservations** table created (empty initially)  
✅ PostgreSQL functions created  
✅ Row Level Security policies enabled

## What Was Created

### Tables

**apartments**
- `id` (UUID, primary key)
- `apartment_id` (TEXT, unique) - e.g., "Esc F 5D"
- `password` (TEXT) - randomly generated 8-char passwords
- `role` ('neighbor' or 'admin')
- `created_at` (timestamp)

**reservations**
- `id` (UUID, primary key)
- `apartment_id` (TEXT, foreign key)
- `start_time` (timestamp)
- `end_time` (timestamp)
- `week_start_date` (date)
- `created_at` (timestamp)

### Functions

- `check_active_reservation(apartment_id)` - Check if apartment has active booking
- `is_current_week(date)` - Check if date is in current week
- `get_current_week_start()` - Get Monday of current week
- `clean_old_reservations()` - Delete old reservations (for weekly reset)

### Security

- Row Level Security (RLS) enabled on both tables
- Neighbors can only modify their own reservations
- Admins can manage all reservations
- Everyone can VIEW all reservations (needed for calendar)

## Troubleshooting

**Error: "extension uuid-ossp does not exist"**
- This should be available by default in Supabase
- If not, enable it in Database → Extensions

**Error: "permission denied"**
- Make sure you're running the script in your Supabase SQL Editor
- You must be the project owner

**Wrong apartment count**
- Re-run the script (it will fail on duplicates but that's OK)
- Or drop tables first: `DROP TABLE IF EXISTS reservations, apartments CASCADE;`

## Next Steps

After successful setup, return to the chat and type **"database ready"** to proceed with TASK-003 (Authentication System).
