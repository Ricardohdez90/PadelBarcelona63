# 🚀 Deployment Guide - Padel Reservation System

## Prerequisites

- Vercel account (free tier): https://vercel.com
- Supabase project already configured with database
- Git repository initialized (✅ already done)

---

## 📦 Deployment Steps

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push to GitHub:**
   ```bash
   # Create a new repository on GitHub first, then:
   git remote add origin https://github.com/YOUR_USERNAME/padel-reservation.git
   git branch -M main
   git push -u origin main
   ```

2. **Connect Vercel to GitHub:**
   - Go to https://vercel.com/new
   - Click "Import Git Repository"
   - Select your GitHub repo
   - Vercel will auto-detect Vite configuration

3. **Configure Environment Variables:**
   Add these in Vercel Dashboard → Settings → Environment Variables:
   ```
   VITE_SUPABASE_URL=your_supabase_url_here
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

4. **Deploy:**
   - Click "Deploy"
   - Wait 1-2 minutes
   - Your app will be live! 🎉

---

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   cd /Users/ricardo/PWS/PADEL63
   vercel
   ```

4. **Add Environment Variables:**
   ```bash
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   ```

5. **Deploy to Production:**
   ```bash
   vercel --prod
   ```

---

## ✅ Post-Deployment Checklist

### 1. Verify Environment Variables
- Go to Vercel Dashboard → Your Project → Settings → Environment Variables
- Ensure both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
- Redeploy if you added them after first deployment

### 2. Test Authentication
- Visit your production URL
- Test login with admin account: `admin` / `admin`
- Test login with a neighbor account (e.g., `Esc A 1A` with generated password)

### 3. Test Booking Flow
- Login as neighbor
- Try to book a time slot
- Verify reservation appears immediately
- Try to cancel reservation

### 4. Test Admin Features
- Login as admin
- Navigate to Admin → Reservas
- Try booking for different apartments
- Test week navigation
- Check password management page
- View all reservations page

### 5. Test Mobile Responsiveness
- Open production URL on mobile device
- Test hamburger menu
- Test calendar scrolling
- Verify touch targets work well

---

## 🔧 Troubleshooting

### Issue: "Supabase client not initialized"
**Solution:** Environment variables not set correctly in Vercel
- Check Dashboard → Settings → Environment Variables
- Ensure variables start with `VITE_` prefix
- Redeploy after adding variables

### Issue: "Database connection error"
**Solution:** Check Supabase RLS policies
- Verify policies are permissive (`USING (true)`)
- Check if database setup.sql was run correctly

### Issue: Build fails on Vercel
**Solution:** Check build logs
- Ensure all dependencies in package.json
- Check for TypeScript/ESLint errors
- Verify Vite config is correct

### Issue: Routes show 404 on refresh
**Solution:** SPA routing not configured
- Already fixed with `vercel.json` rewrites
- If issue persists, check vercel.json is committed

---

## 📊 Monitoring & Updates

### View Logs
- Vercel Dashboard → Deployments → Click deployment → Logs
- Real-time function logs available in dashboard

### Automatic Deployments
- Every `git push` to main branch triggers auto-deployment
- View deployment status in Vercel dashboard
- Rollback available from dashboard if needed

### Domain Configuration
- Default: `your-project.vercel.app`
- Custom domain: Vercel Dashboard → Settings → Domains
- Free HTTPS included automatically

---

## 🎯 Production Optimization

### Already Implemented:
- ✅ Vite production build optimized
- ✅ Tailwind CSS purged (only used classes)
- ✅ React production mode
- ✅ Asset minification
- ✅ Automatic code splitting

### Recommended (Optional):
- [ ] Add analytics (Vercel Analytics is free)
- [ ] Enable Vercel Speed Insights
- [ ] Set up monitoring alerts
- [ ] Configure custom domain

---

## 💰 Cost Estimate

### Current Stack Costs:
- **Vercel (Frontend):** FREE
  - 100 GB bandwidth/month
  - Unlimited deployments
  - Custom domains included
  
- **Supabase (Backend):** FREE
  - 500 MB database
  - 50,000 monthly active users
  - Unlimited API requests

**Total Monthly Cost: $0** 🎉

### If You Exceed Free Tier:
- Vercel Pro: $20/month (unlikely for community app)
- Supabase Pro: $25/month (starts at 8GB database)

---

## 📞 Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **React Router:** https://reactrouter.com
- **Vite:** https://vitejs.dev

---

## 🎉 You're Live!

Once deployed, share your production URL with the community:
```
https://your-project-name.vercel.app
```

**Credentials for admin:**
- Username: `admin`
- Password: `admin`

**Note:** Consider changing admin password in production via Supabase dashboard!

---

**Deployment Date:** 2026-02-20  
**Version:** 1.0.0  
**Status:** Production Ready ✅
