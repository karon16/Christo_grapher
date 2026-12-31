# Supabase Setup Guide (5 Minutes)

Your portfolio automatically runs in **local preview mode** (storing edits in `data/portfolio.json` and uploads in `public/uploads/`) until you connect Supabase. Once you add your Supabase keys to `.env.local`, it switches directly to Postgres + Supabase Storage + Supabase Auth.

## 1. Create a Free Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new project (choose **Northeast Asia (Seoul)** for the fastest speeds in South Korea).
2. Save your database password somewhere safe.

## 2. Create Your Single Admin Account
1. In the Supabase Dashboard, open **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter your email and a strong password, and check **Auto Confirm User**.
4. In **Authentication → Sign In / Providers → Email**, disable **"Enable Sign Ups"** (or keep public signups off) so nobody else can register an account.

## 3. Run the Database & Storage Schema
1. Open [supabase/schema.sql](./supabase/schema.sql).
2. Replace `'you@example.com'` on line 18 inside `public.is_portfolio_admin()` with your **exact** admin email from Step 2.
3. Paste the entire file into Supabase Dashboard → **SQL Editor → New query** and click **Run**.

This creates:
- Tables: `site_settings`, `series`, `photos`, `exhibitions`
- Strict Row-Level Security (public read for published records, admin-only write)
- Public-read Storage bucket: `portfolio-media` (15 MB max, JPEG/PNG/WebP/AVIF, admin-only upload/delete)
- Initial English seed content for your 5 starting series

## 4. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values from **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
ADMIN_EMAIL=your-exact-admin-email@example.com
```

Restart `npm run dev` (or add the same 3 variables to Vercel → Project Settings → Environment Variables when deploying).

## 5. Free-Tier Tip: Preventing 7-Day Pause
Supabase free projects pause after 7 days of inactivity. To prevent pausing, either sign into `/admin` once a week or set up a lightweight weekly HTTP ping to your portfolio homepage (which reads from Supabase) via a free cron service such as GitHub Actions or cron-job.org.

## Notes on Image Sizes
The `/admin` uploader includes **client-side optimization** (automatically resizing large photos to `2000px` max edge and converting to WebP/JPEG). At ~350–750 KB per plate, the 1 GB free Supabase Storage tier comfortably holds **1,300 to 2,800 photographs**.
