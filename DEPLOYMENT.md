# Deployment Guide: Render + Neon

Deploy your Herbal Growers website to Render (hosting) with Neon (PostgreSQL database) in under 10 minutes.

## Prerequisites

1. **GitHub Account** - Create one at https://github.com
2. **Render Account** - Sign up at https://render.com (free)
3. **Neon Account** - Sign up at https://neon.tech (free PostgreSQL)

## Step 1: Push Code to GitHub

### 1.1 Create GitHub Repository

```bash
cd /home/user/herbal-growers
git init
git add .
git commit -m "Initial commit: Herbal Growers e-commerce site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/herbal-growers.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

### 1.2 Verify on GitHub

Visit: `https://github.com/YOUR_USERNAME/herbal-growers`

---

## Step 2: Create Neon Database

### 2.1 Sign Up & Create Project

1. Go to https://neon.tech
2. Sign up with email or GitHub
3. Click **"Create a project"**
4. Choose region (pick closest to your users)
5. Database name: `herbal` (or any name)
6. User: `herbal_user` (or any user)

### 2.2 Get Connection String

1. After project created, click **"Connection String"**
2. Copy the **PostgreSQL** URL (looks like):
   ```
   postgresql://herbal_user:password@endpoint.neon.tech:5432/herbal?sslmode=require
   ```
3. **Save this URL** - you'll need it in Step 3

---

## Step 3: Deploy to Render

### 3.1 Connect GitHub to Render

1. Go to https://render.com
2. Sign up (use GitHub for easiest signup)
3. Click **"New +"** → **"Web Service"**
4. Select **"Deploy an existing repository"**
5. Click **"Connect GitHub"** and authorize Render
6. Select your repo: `herbal-growers`

### 3.2 Configure Deployment

**Fill in the form:**

| Field | Value |
|-------|-------|
| **Name** | `herbal-growers` |
| **Environment** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server-prod.js` |
| **Plan** | `Free` |

### 3.3 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Paste the Neon URL from Step 2.2 |
| `PORT` | `5000` |

✅ **Important**: For `DATABASE_URL`, paste the full Neon connection string

### 3.4 Deploy

1. Scroll down and click **"Create Web Service"**
2. Render starts building (takes 2-3 minutes)
3. Watch the logs for "Server running on port 5000"

### 3.5 Get Your URL

Once deployed, you'll see a URL like:
```
https://herbal-growers.onrender.com
```

---

## Step 4: Verify Deployment

### 4.1 Test Customer Store

Visit: `https://herbal-growers.onrender.com`

✅ You should see:
- Herbal Growers header
- 20 products loaded
- Shopping cart working
- Filter buttons

### 4.2 Test Admin Panel

Visit: `https://herbal-growers.onrender.com/admin`

✅ You should see:
- Dashboard with stats
- Products list
- Orders section
- Add/Edit/Delete buttons

### 4.3 Test API

```bash
curl https://herbal-growers.onrender.com/api/products
```

Should return JSON with 20 products.

---

## Step 5: Custom Domain (Optional)

### 5.1 Connect Custom Domain

1. On Render dashboard, go to your service
2. Click **"Settings"** → **"Custom Domain"**
3. Enter your domain: `herbalgrowers.com`
4. Update DNS records as Render instructs
5. Wait 5-30 minutes for DNS to propagate

Your site will be live at: `https://herbalgrowers.com` (and `/order` path)

---

## Ongoing Management

### View Logs

Render Dashboard → Service → Logs

### Restart Service

Render Dashboard → Service → "Redeploy"

### Update Code

Just push to GitHub:
```bash
git add .
git commit -m "Updated products"
git push origin main
```

Render auto-deploys on push! ✅

### Database Backups

Neon provides automatic backups. Visit https://console.neon.tech to manage.

---

## Troubleshooting

### "Cannot connect to database"
- Verify DATABASE_URL is correct in Render environment variables
- Check Neon connection string format
- Ensure IP is allowed (Neon allows all by default)

### "Products not loading"
- Check Render logs: `tail -f logs`
- Verify DATABASE_URL is set
- Run migrations: `node server-prod.js` creates tables automatically

### "502 Bad Gateway"
- Service crashed, check Render logs
- Usually a database connection issue
- Verify DATABASE_URL environment variable

### "Products disappear after restart"
- Normal with free tier (Neon projects spin down)
- Products will reload on restart - no data loss with PostgreSQL
- Use Neon's paid tier to prevent spin-down

---

## Free Tier Limits

| Service | Limit | Notes |
|---------|-------|-------|
| **Render** | 750 hrs/mo | Free service stops after 15 min inactivity |
| **Neon** | Free tier | Always available, 3 GB storage |
| **Storage** | 1 GB | Enough for thousands of products/orders |
| **Bandwidth** | 100 GB/mo | Sufficient for most stores |

---

## Production Checklist

- [ ] Database URL set in environment variables
- [ ] NODE_ENV set to `production`
- [ ] SSL certificate installed (Render handles this)
- [ ] Email notifications working (optional setup)
- [ ] Payment method configured (Stripe keys if needed)
- [ ] Backup strategy (Neon backups enabled)
- [ ] Custom domain configured
- [ ] Admin password protected (optional enhancement)

---

## Next Steps

After deployment:

1. **Add Products** - Visit admin panel to add your herbal products
2. **Configure Payments** - Add Stripe/PayPal keys for real payments
3. **Email Notifications** - Set up order confirmations
4. **Analytics** - Add Google Analytics for traffic tracking
5. **SEO** - Update meta tags for search engines

---

## Support

- **Render Docs**: https://render.com/docs
- **Neon Docs**: https://neon.tech/docs
- **Node.js**: https://nodejs.org/docs

Your site is now live! 🎉
