# LUCK36 Cloud Setup Guide

Deploy LUCK36 to the cloud with a complete cloud development workflow.

## Overview

```
GitHub (Source Code)
    ↓
GitHub Codespaces (Development)
    ↓
├── Backend: Render/Railway (Deployed API)
├── Database: Supabase (Cloud PostgreSQL)
└── Frontend: EAS (Mobile App Builder)
```

## Step 1: Push to GitHub

### 1.1 Create GitHub Repository

```bash
# Navigate to project root
cd d:\IDEAS\LUCK36

# Initialize git
git init
git add .
git commit -m "Initial LUCK36 commit: Foundation setup"

# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
dist/
build/

# Environment
.env
.env.local
.env.*.local

# Expo
.expo/
.expo-shared/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Mobile build artifacts
ios/Pods/
android/.gradle/
*.jks
*.keystore
EOF

git add .gitignore
git commit -m "Add .gitignore"

# Add remote (replace with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/luck36.git
git branch -M main
git push -u origin main
```

### 1.2 Repository Structure (GitHub)

```
luck36/
├── frontend/           # React Native + Expo
├── backend/            # Node.js + Express
├── docs/               # Documentation
├── .github/
│   └── workflows/
│       ├── backend-deploy.yml
│       └── frontend-build.yml
├── CLOUD_SETUP.md
└── README.md
```

---

## Step 2: Cloud Development with GitHub Codespaces

### 2.1 Enable Codespaces

1. Go to your GitHub repo
2. Click **Code** → **Codespaces** → **Create codespace on main**
3. VS Code opens in browser with full environment

### 2.2 Codespaces Configuration

Create `.devcontainer/devcontainer.json`:

```json
{
  "name": "LUCK36 Development",
  "image": "mcr.microsoft.com/devcontainers/javascript-node:18",
  "features": {
    "ghcr.io/devcontainers/features/github-cli:1": {},
    "ghcr.io/devcontainers/features/docker-in-docker:2": {}
  },
  "customizations": {
    "vscode": {
      "extensions": [
        "dbaeumer.vscode-eslint",
        "esbenp.prettier-vscode",
        "ms-vscode.vscode-typescript-vue",
        "msjsdiag.debugger-for-chrome"
      ],
      "settings": {
        "editor.formatOnSave": true,
        "editor.defaultFormatter": "esbenp.prettier-vscode"
      }
    }
  },
  "postCreateCommand": "npm install -g expo-cli eas-cli && cd frontend && npm install && cd ../backend && npm install",
  "forwardPorts": [3000, 19000, 19001, 19002],
  "portsAttributes": {
    "3000": {
      "label": "Backend API",
      "onAutoForward": "notify"
    },
    "19000": {
      "label": "Expo Dev Server",
      "onAutoForward": "notify"
    }
  }
}
```

### 2.3 Work in Codespaces

```bash
# Backend (Terminal 1)
cd backend
npm run dev
# API available at: http://localhost:3000

# Frontend (Terminal 2)
cd frontend
npm start
# Access Expo dev server at: http://localhost:19000
```

---

## Step 3: Deploy Backend to Cloud

### Option A: Render (Recommended - Easiest)

#### 3.1 Connect Render

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click **New +** → **Web Service**
4. Connect your GitHub repository
5. Configure:
   - **Name:** `luck36-backend`
   - **Environment:** `Node`
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm run build && npm start`
   - **Region:** Choose closest to your users

#### 3.2 Add Environment Variables

In Render dashboard → **Environment**:

```
DATABASE_URL=postgresql://user:password@supabase-host/luck36
JWT_SECRET=your-random-secret-key
NODE_ENV=production
APPLE_TEAM_ID=your-id
GOOGLE_CLIENT_ID=your-id
REVENUECAT_API_KEY=your-key
CORS_ORIGIN=https://your-domain.com
```

#### 3.3 Deploy

```bash
# Render auto-deploys on git push to main
git add .
git commit -m "Backend ready for cloud"
git push origin main

# Monitor at: https://dashboard.render.com
# Your API will be live at: https://luck36-backend.onrender.com
```

**Cost:** Free tier available (sleeps after 15 min inactivity), $7+/month for always-on

---

### Option B: Railway (Alternative)

1. Go to [railway.app](https://railway.app)
2. Click **New Project** → **Deploy from GitHub repo**
3. Select `luck36` repository
4. Add variables in **Variables** tab
5. Railway auto-deploys on push

**Cost:** Free tier with $5 credit/month, pay-as-you-go after

---

### Option C: AWS (Most Powerful)

1. Create EC2 instance (t3.micro free tier)
2. Install Node.js & PostgreSQL
3. Deploy backend via GitHub Actions (CI/CD)
4. Use S3 for assets

**Cost:** Free tier first 12 months, then ~$10-20/month

---

## Step 4: Cloud Database with Supabase

### 4.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click **New Project**
3. Configure:
   - **Name:** `luck36`
   - **Password:** Generate strong password
   - **Region:** Same as backend for low latency
   - **Pricing Plan:** Free or Pro ($25/month)

### 4.2 Initialize Database Schema

#### In Supabase Dashboard:

1. Go to **SQL Editor**
2. Click **New Query**
3. Paste the entire schema from `backend/src/db/schema.sql`
4. Click **Run**

#### Or via CLI:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref your-project-id

# Push migrations
supabase migration new init_schema
# Copy schema.sql content to migration file
supabase db push
```

### 4.3 Get Connection String

In Supabase Dashboard → **Settings** → **Database**:

```
postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres
```

Add to your cloud deployment's environment variables.

---

## Step 5: CI/CD with GitHub Actions

### 5.1 Backend Auto-Deploy

Create `.github/workflows/backend-deploy.yml`:

```yaml
name: Deploy Backend

on:
  push:
    branches: [main]
    paths:
      - 'backend/**'
      - '.github/workflows/backend-deploy.yml'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Render
        env:
          RENDER_DEPLOY_HOOK: ${{ secrets.RENDER_DEPLOY_HOOK }}
        run: |
          curl "$RENDER_DEPLOY_HOOK"
```

**Setup:**
1. In Render dashboard → **Settings** → copy **Deploy Hook URL**
2. In GitHub repo → **Settings** → **Secrets** → add `RENDER_DEPLOY_HOOK`
3. Now every push to `backend/` auto-deploys!

### 5.2 Frontend Build Automation

Create `.github/workflows/frontend-build.yml`:

```yaml
name: Build Frontend

on:
  push:
    branches: [main]
    paths:
      - 'frontend/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: cd frontend && npm install
      
      - name: Build
        run: cd frontend && npm run build
      
      - name: Lint
        run: cd frontend && npm run lint
```

---

## Step 6: Configure Frontend for Cloud API

### 6.1 Update API Base URL

Edit `frontend/.env.production`:

```env
EXPO_PUBLIC_API_URL=https://luck36-backend.onrender.com/api
```

### 6.2 Update App Config

Edit `frontend/app.json`:

```json
{
  "extra": {
    "apiUrl": "https://luck36-backend.onrender.com/api",
    "environment": "production"
  }
}
```

### 6.3 Build for Cloud

```bash
cd frontend

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Monitor at: https://expo.dev/builds
```

---

## Step 7: Monitoring & Logs

### View Backend Logs

**Render:**
```bash
# CLI
render logs luck36-backend
```

**Railway:**
```bash
# CLI
railway logs
```

**GitHub Actions:**
- Go to repo → **Actions** → click workflow → view logs

### Monitor Database

**Supabase Dashboard:**
- Real-time queries
- Database usage
- Performance metrics

---

## Step 8: Domain & SSL

### Custom Domain (Render)

1. Render dashboard → **Redirects** → **Add custom domain**
2. Point DNS to Render nameservers
3. SSL auto-configured

### Example DNS Setup

```
Name: api.luck36.com
Type: CNAME
Value: luck36-backend.onrender.com
```

---

## Cost Breakdown

| Service | Free Tier | Paid |
|---------|-----------|------|
| **GitHub** | Unlimited | N/A (free) |
| **Codespaces** | 60 hrs/month | $0.18/hr |
| **Render** | Shared CPU, sleeps | $7+/month |
| **Supabase** | 500MB database | $25+/month |
| **EAS** | 30 builds/month | $99/month (unlimited) |
| **Domain** | - | $10-15/year |
| **TOTAL** | ~Free | ~$50-100/month |

---

## Complete Cloud Workflow

```bash
# 1. Work in GitHub Codespaces
#    - Edit code in browser
#    - Test locally

# 2. Push to GitHub
git add .
git commit -m "feature: implement game logic"
git push origin main

# 3. Auto-deployments trigger
#    - Backend tests & deploys to Render
#    - Frontend builds via EAS
#    - Database migrations run

# 4. Monitor
#    - View logs in Render dashboard
#    - Check Supabase metrics
#    - Test API at https://luck36-backend.onrender.com/api/health

# 5. Build Mobile App
#    - EAS handles iOS/Android builds
#    - App connects to cloud backend
#    - Ready for App Store/Play Store submission
```

---

## Quick Reference

| Task | Command/Link |
|------|--------------|
| **Code** | GitHub Codespaces |
| **Backend API** | https://luck36-backend.onrender.com |
| **Database** | Supabase Dashboard |
| **Logs** | GitHub Actions / Render CLI |
| **Deploy** | Auto on git push |
| **Build Mobile** | `eas build` |

---

## Troubleshooting

### Backend won't deploy

```bash
# Check build logs in Render dashboard
# Verify DATABASE_URL is correct
# Run locally: npm run dev
```

### Database connection fails

```bash
# Verify Supabase connection string
# Check firewall rules allow your IP
# Test: psql $DATABASE_URL
```

### Codespaces slow

```bash
# Codespaces specs: 2-4 cores, 8GB RAM
# Close unused terminals
# Restart codespace
```

---

## Next Steps

1. ✅ Create GitHub repo
2. ✅ Enable GitHub Codespaces
3. ✅ Create Supabase project
4. ✅ Deploy backend to Render
5. ✅ Set up CI/CD
6. ✅ Build & submit to App Store/Play Store

You'll have a fully cloud-based, production-ready setup!
