# 🚀 LUCK36 Deployment Guide

Complete guide to deploy LUCK36 to production.

## Overview

```
Local Development
       ↓
GitHub (Version Control)
       ↓
GitHub Actions (CI/CD)
       ↓
Render/Railway (Backend)  +  Supabase (Database)
       ↓
App Store / Play Store (Mobile)
```

## Development Setup

### Local with Docker

```bash
# Start all services locally
docker-compose up -d

# Check services
docker ps
# Backend: http://localhost:3000
# Database: localhost:5432
# PgAdmin: http://localhost:5050

# Stop everything
docker-compose down
```

### Without Docker

```bash
# Terminal 1: PostgreSQL
# Install PostgreSQL locally or use Supabase

# Terminal 2: Backend
cd backend
npm install
npm run dev
# API: http://localhost:3000

# Terminal 3: Frontend
cd frontend
npm install
npm start
# Expo: http://localhost:19000
```

---

## Cloud Deployment

### 1. GitHub (Always First)

```bash
# Ensure all code is committed
git status

# If needed, add all changes
git add .
git commit -m "deployment: prepare for production"

# Push to GitHub
git push origin main
```

### 2. Database: Supabase

#### Create Project

1. Go to [supabase.com](https://supabase.com)
2. Click **New Project**
3. Configure:
   - **Database password:** Generate strong one
   - **Region:** Same as backend for low latency
   - **Pricing:** Free or Pro

#### Initialize Schema

**Option A: Using Dashboard**
1. **SQL Editor** → **New Query**
2. Paste `backend/src/db/schema.sql`
3. Click **Run**

**Option B: Using CLI**
```bash
npm install -g supabase
supabase link --project-ref your-project-id
supabase db push
```

#### Get Connection String

**Settings** → **Database** → Copy connection string

```
postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres
```

### 3. Backend: Choose Your Platform

#### Option A: Render (Recommended)

```bash
# 1. Go to render.com
# 2. New + → Web Service
# 3. Connect GitHub repo
# 4. Configure:

Name: luck36-backend
Environment: Node
Build: cd backend && npm install
Start: cd backend && npm run build && npm start
Region: (closest to users)

# 5. Environment variables:
DATABASE_URL=your-supabase-connection-string
NODE_ENV=production
JWT_SECRET=(generate with: openssl rand -base64 32)
CORS_ORIGIN=https://yourapp.com (or * for development)
```

Your API will be live at: `https://luck36-backend.onrender.com`

#### Option B: Railway

```bash
# 1. Go to railway.app
# 2. New Project → Deploy from GitHub
# 3. Select luck36 repo
# 4. Add variables in Variables tab
# 5. Railway auto-deploys on push
```

#### Option C: AWS EC2

```bash
# 1. Create EC2 instance (t3.micro free tier)
# 2. SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# 3. Install dependencies
sudo yum update -y
sudo yum install -y nodejs npm postgresql-client

# 4. Clone repo
git clone https://github.com/USERNAME/luck36.git
cd luck36

# 5. Install and build
cd backend
npm install
npm run build

# 6. Configure environment
cp .env.example .env
# Edit .env with Supabase credentials

# 7. Set up systemd service
sudo tee /etc/systemd/system/luck36-backend.service > /dev/null << 'EOF'
[Unit]
Description=LUCK36 Backend
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/home/ec2-user/luck36/backend
ExecStart=/usr/bin/node dist/index.js
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable luck36-backend
sudo systemctl start luck36-backend

# 8. Set up Nginx reverse proxy (optional)
sudo yum install -y nginx
# Configure nginx.conf to proxy to localhost:3000
sudo systemctl start nginx
```

---

### 4. Frontend: EAS Build

#### Setup

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
cd frontend
eas build:configure
```

#### Build for iOS

```bash
eas build --platform ios

# Monitor at: https://expo.dev/builds
# When ready: submit to App Store with Xcode
```

#### Build for Android

```bash
eas build --platform android

# Download APK or AAB
# Upload to Google Play Store
```

#### Update Backend URL

Before building, ensure `frontend/app.json` has:

```json
{
  "extra": {
    "apiUrl": "https://luck36-backend.onrender.com/api"
  }
}
```

---

## CI/CD Automation

### Auto-Deploy on Git Push

GitHub Actions workflows are configured:

- `.github/workflows/backend-deploy.yml` - Auto-deploy backend on `backend/` changes
- `.github/workflows/frontend-build.yml` - Build frontend on `frontend/` changes

#### Setup

**For Backend Auto-Deploy:**

1. In Render dashboard → **Settings** → **Deploy Hook**
2. Copy the URL
3. In GitHub repo → **Settings** → **Secrets** → **New secret**
4. Name: `RENDER_DEPLOY_HOOK`
5. Value: (paste the URL)

Now: Every `git push` to `backend/` auto-deploys!

**For Frontend Auto-Deploy:**

1. Create Expo account at [expo.dev](https://expo.dev)
2. Run: `eas login`
3. Get token: `eas secret create --scope project`
4. In GitHub → **Settings** → **Secrets** → **New secret**
5. Name: `EXPO_TOKEN`
6. Value: (paste token)

---

## Monitoring & Logging

### Backend Logs

**Render:**
```bash
render logs luck36-backend
```

**Railway:**
```bash
railway logs
```

**GitHub Actions:**
- Go to repo → **Actions** → click workflow → view logs

### Database Monitoring

**Supabase Dashboard:**
- Real-time queries
- Database usage
- Performance metrics

### Error Tracking (Optional)

```bash
# Add Sentry for error tracking
npm install @sentry/node

# Configure in backend/src/index.ts
import * as Sentry from "@sentry/node";
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

---

## Custom Domain Setup

### Render

1. Go to service → **Settings** → **Redirect**
2. Add custom domain: `api.luck36.com`
3. Update DNS:

```
Name: api
Type: CNAME
Value: luck36-backend.onrender.com
```

### SSL Certificate

- Render: Auto-configured ✅
- Railway: Auto-configured ✅
- AWS: Use AWS Certificate Manager or Let's Encrypt

---

## Security Checklist

- [ ] All secrets in environment variables (not in code)
- [ ] HTTPS enforced (SSL certificate)
- [ ] CORS restricted to your domain
- [ ] Database backups configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] SQL injection prevention (parameterized queries)
- [ ] CSRF protection enabled
- [ ] Secrets rotated regularly
- [ ] GitHub branch protection rules set

---

## Scaling & Performance

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_users_apple_sub ON users(apple_sub);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_game_rounds_user_id ON game_rounds(user_id);
CREATE INDEX idx_token_ledger_user_id ON token_ledger(user_id);
```

### Backend Optimization

- Enable caching (Redis)
- Use connection pooling (already configured)
- Compress responses (gzip middleware)
- Implement rate limiting

### Database Scaling

| Tier | Storage | Connections | Cost |
|------|---------|-------------|------|
| Free | 500 MB | 2 | $0 |
| Pro | 50 GB | 10 | $25/mo |
| Team | 500 GB | 100 | $100/mo |

---

## Post-Deployment Checklist

- [ ] Backend health check: `https://api.luck36.com/api/health`
- [ ] Database accessible from backend
- [ ] Env variables set correctly
- [ ] Age gate works
- [ ] Auth flows work
- [ ] Game play works end-to-end
- [ ] Ledger updates correctly
- [ ] Mobile app connects to backend
- [ ] All errors caught and logged
- [ ] Performance acceptable (< 500ms response time)
- [ ] No sensitive data in logs
- [ ] Backups configured

---

## Troubleshooting

### Backend won't start

```bash
# Check logs
# Check DATABASE_URL is correct
# Verify database is accessible
# Run migrations: npm run db:migrate
```

### High response times

```bash
# Check database performance
# Add caching layer (Redis)
# Optimize queries
# Check server resources
```

### Mobile app won't connect

```bash
# Verify CORS is configured
# Check API_URL is correct
# Test: curl https://api.luck36.com/api/health
# Check network connectivity
```

---

## Disaster Recovery

### Database Backup

**Supabase:**
- Automatic daily backups
- 7-day retention (free tier)
- Download backups from dashboard

**Manual backup:**
```bash
pg_dump postgresql://user:pass@host/db > backup.sql
```

### Recovery

```bash
psql postgresql://user:pass@host/db < backup.sql
```

---

## Cost Summary

| Item | Free | Paid | Notes |
|------|------|------|-------|
| **GitHub** | ✅ | - | Unlimited public repos |
| **Codespaces** | 60 hrs/mo | $0.18/hr | Good for development |
| **Supabase** | 500MB | $25+/mo | Cloud PostgreSQL |
| **Render** | Shared | $7+/mo | Backend hosting |
| **EAS** | 30 builds/mo | $99/mo | Mobile app builds |
| **Domain** | - | $10-15/yr | Custom domain |
| **Total** | ~$0 | $50-150/mo | Scales with usage |

---

## Going Live (App Store / Play Store)

### Pre-Submission

1. ✅ All screens implemented
2. ✅ Game fully functional
3. ✅ 18+ age gate working
4. ✅ All legal docs finalized
5. ✅ Backend stable & monitored
6. ✅ No test/debug data in production

### iOS App Store

1. Create app listing in App Store Connect
2. Build with EAS: `eas build --platform ios --profile production`
3. Upload to TestFlight for testing
4. Submit for review (see `docs/APPLE_APP_STORE_SUBMISSION_GUIDE.md`)

### Google Play Store

1. Create app listing in Google Play Console
2. Build with EAS: `eas build --platform android --profile production`
3. Upload AAB to Google Play
4. Submit for review (usually approved in hours)

---

## Support & Resources

- **Render Docs:** https://render.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **Expo Docs:** https://docs.expo.dev
- **React Native Docs:** https://reactnative.dev/docs

---

**Last Updated:** 2024-12-04
**Status:** Production-Ready ✅
