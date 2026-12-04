# ☁️ LUCK36 Cloud Quick Start (10 minutes)

Get LUCK36 running in the cloud in 10 minutes.

## Prerequisites

- GitHub account (free)
- 10 minutes of time

## Step 1: Push to GitHub (2 min)

```bash
cd d:\IDEAS\LUCK36

# Initialize git
git init
git add .
git commit -m "Initial LUCK36 commit"

# Create GitHub repo
# Go to github.com/new and create a repo called "luck36"

# Add remote (replace USERNAME)
git remote add origin https://github.com/USERNAME/luck36.git
git branch -M main
git push -u origin main
```

✅ Your code is now in GitHub!

---

## Step 2: Enable GitHub Codespaces (1 min)

1. Go to your repo: `github.com/USERNAME/luck36`
2. Click **Code** → **Codespaces** → **Create codespace on main**
3. Wait 1-2 minutes for environment to build
4. VS Code opens in browser

✅ You can now edit code from anywhere in the browser!

---

## Step 3: Set Up Cloud Database (3 min)

### Option A: Supabase (Easiest)

1. Go to [supabase.com](https://supabase.com)
2. Click **Sign Up** → **Continue with GitHub**
3. Click **New Project** → **Create a new project**
4. Fill in:
   - Organization: (create new)
   - Project name: `luck36`
   - Database password: (auto-generate)
   - Region: (closest to you)
   - Pricing: Free
5. Wait 2 min for database to initialize

6. Click **SQL Editor** → **New Query**
7. Copy-paste entire `backend/src/db/schema.sql`
8. Click **Run**

✅ Your cloud database is ready!

**Get Connection String:**
- Go to **Settings** → **Database**
- Copy the **Connection string** (looks like: `postgresql://postgres:...@db.supabase.co:5432/postgres`)
- You'll need this in next step

---

## Step 4: Deploy Backend to Cloud (3 min)

### Using Render (Easiest)

1. Go to [render.com](https://render.com)
2. Click **Sign Up** → **GitHub** → Authorize
3. Click **Dashboard** → **New +** → **Web Service**
4. Select `luck36` repo → Continue
5. Configure:
   - **Name:** `luck36-backend`
   - **Environment:** Node
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm run build && npm start`
   - **Region:** (choose closest)

6. Click **Advanced** → **Add Environment Variable**
   - **Key:** `DATABASE_URL`
   - **Value:** (paste your Supabase connection string from Step 3)

7. Add more variables:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = (generate random: `openssl rand -base64 32`)
   - `CORS_ORIGIN` = `*` (for development; restrict later)

8. Click **Create Web Service**

✅ Your backend is deploying! Check the dashboard. It'll be live in 1-2 minutes.

**Your API URL:** `https://luck36-backend.onrender.com` (wait for deployment)

---

## Step 5: Update Frontend Config (1 min)

In **GitHub Codespaces** (from Step 2):

```bash
# Open terminal in Codespaces

# Edit frontend environment
cat > frontend/.env.production << 'EOF'
EXPO_PUBLIC_API_URL=https://luck36-backend.onrender.com/api
EOF

# Commit and push
git add frontend/.env.production
git commit -m "Update API URL for cloud backend"
git push origin main
```

✅ Your frontend now connects to the cloud backend!

---

## Done! 🎉

You now have:

✅ **Code in GitHub** - Accessible from anywhere
✅ **GitHub Codespaces** - Browser-based IDE for editing
✅ **Cloud Database** - Supabase (PostgreSQL)
✅ **Cloud Backend API** - Live at `https://luck36-backend.onrender.com`
✅ **Auto-Deployment** - Git push = auto-deploy

---

## Next: Test It

### Test Backend API

```bash
# In your browser or terminal:
curl https://luck36-backend.onrender.com/api/health

# Should return:
# {"status":"ok","timestamp":"2024-..."}
```

### Test in Codespaces

```bash
# In Codespaces terminal
cd frontend
npm start

# Scan QR code with Expo Go app
# Should connect to cloud backend
```

---

## Commands Reference

```bash
# In Codespaces

# Backend
cd backend
npm run dev              # Run locally
npm run build            # Build for production

# Frontend  
cd frontend
npm start               # Start Expo dev server
npm run build:ios       # Build for iOS
npm run build:android   # Build for Android

# Git
git status
git add .
git commit -m "message"
git push origin main    # Auto-deploys!
```

---

## Environment Variables Summary

| Service | Variable | Value |
|---------|----------|-------|
| Render (Backend) | `DATABASE_URL` | Your Supabase connection string |
| Render | `JWT_SECRET` | Random key (use: `openssl rand -base64 32`) |
| Render | `NODE_ENV` | `production` |
| Frontend | `EXPO_PUBLIC_API_URL` | `https://luck36-backend.onrender.com/api` |

---

## Troubleshooting

### Backend won't deploy

```bash
# Check Render logs
# Settings → Logs → scroll to bottom

# Common issues:
# - DATABASE_URL not set
# - Invalid connection string
# - Build command failed

# Fix: Update environment in Render dashboard → Environment
```

### Database connection failed

```bash
# Verify Supabase connection string:
# Settings → Database → Connection string

# Should look like:
# postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres

# Test locally:
psql "your-connection-string"
```

### Frontend won't connect

```bash
# Check EXPO_PUBLIC_API_URL is set
cat frontend/.env.production

# Should show:
# EXPO_PUBLIC_API_URL=https://luck36-backend.onrender.com/api

# Check backend is running:
curl https://luck36-backend.onrender.com/api/health
```

---

## Cost Breakdown

| Service | Free? | Cost |
|---------|-------|------|
| GitHub Codespaces | 60 hrs/month | $0.18/hr after |
| GitHub | ✅ | Free |
| Supabase | ✅ 500MB DB | $25+/month |
| Render | ✅ (sleeps) | $7+/month always-on |
| **Total** | ✅ | $25-50/month |

---

## 🚀 You're Now in the Cloud!

Your LUCK36 app is:
- 📝 In GitHub (version control)
- 💻 Editable in Codespaces (browser IDE)
- 🗄️ Backed by cloud database (Supabase)
- 🌐 API live on the internet (Render)
- 🔄 Auto-deploying on every git push

**Next steps:**
1. Implement game endpoints
2. Build game screens
3. Submit to App Store/Play Store

Need help? See [CLOUD_SETUP.md](./CLOUD_SETUP.md) for details.
