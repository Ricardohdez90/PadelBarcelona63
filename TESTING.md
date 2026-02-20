# Testing Authentication System

## How to Test

### 1. Start the Development Server

```bash
cd /Users/ricardo/PWS/PADEL63
npm run dev
```

Open http://localhost:5173 in your browser.

### 2. Test Login

#### **Test as Admin:**
- **Apartamento:** `admin`
- **Contraseña:** `admin`
- Should redirect to `/admin` (Admin Dashboard)

#### **Test as Neighbor:**
First, get a real apartment's password from your Supabase database:

```sql
-- Run in Supabase SQL Editor
SELECT apartment_id, password 
FROM apartments 
WHERE role = 'neighbor' 
LIMIT 5;
```

Example result:
- **Apartamento:** `Esc A 1A`
- **Contraseña:** (copy the password from database)
- Should redirect to `/calendar`

### 3. Test Features

✅ **Login Page**
- Beautiful UI with padel theme
- Input validation
- Error messages for wrong credentials
- Loading state during login

✅ **Navbar**
- Shows logged-in user's apartment ID
- Admin users see "Reservar" and "Panel Admin" links
- Logout button works

✅ **Protected Routes**
- Cannot access `/calendar` or `/admin` without login
- Automatic redirect to `/login`

✅ **Role-Based Redirect**
- Admin → `/admin`
- Neighbor → `/calendar`

### 4. Logout

Click "Cerrar Sesión" in the navbar.
- Clears session
- Redirects to login page
- Shows success toast

## Expected Behavior

1. ✅ Visit `/` → Redirects to `/login`
2. ✅ Login with wrong credentials → Error toast
3. ✅ Login as admin → Redirects to admin dashboard
4. ✅ Login as neighbor → Redirects to calendar
5. ✅ Try to access protected route without login → Redirects to login
6. ✅ Logout → Returns to login page

## Next Steps

After testing authentication:
- Type **"auth works"** to proceed with TASK-004 (Calendar View)
- Or report any issues found
