# ⚡ Quick Deploy to Render + Neon (5 minutes)

## In 5 Simple Steps:

### 1️⃣ Push to GitHub
```bash
cd /home/user/herbal-growers
git init
git add .
git commit -m "Herbal Growers"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/herbal-growers.git
git push -u origin main
```
*(Replace YOUR_USERNAME with your GitHub username)*

### 2️⃣ Create Neon Database
- Go to https://neon.tech → Sign up
- Create project → Copy the PostgreSQL connection string
- Example: `postgresql://herbal_user:xxx@endpoint.neon.tech:5432/herbal`

### 3️⃣ Deploy to Render
- Go to https://render.com → Sign up
- Click "New" → "Web Service"
- Connect your GitHub repo (herbal-growers)
- Fill in:
  - **Name**: `herbal-growers`
  - **Build**: `npm install`
  - **Start**: `node server-prod.js`
  - **Plan**: Free
- Click "Advanced" → Add env vars:
  - `NODE_ENV` = `production`
  - `DATABASE_URL` = (paste your Neon URL)
- Click "Create Web Service"

### 4️⃣ Wait 2-3 Minutes
Render builds and deploys automatically. Watch the logs!

### 5️⃣ Visit Your Site
- **Store**: https://herbal-growers.onrender.com
- **Admin**: https://herbal-growers.onrender.com/admin

**Done!** 🎉 Your site is live!

---

## Add Custom Domain (Optional)
In Render dashboard → Settings → Custom Domain → Enter: `herbalgrowers.com`

---

## Auto-Deploy Updates
Every time you push to GitHub, Render auto-deploys:
```bash
git add .
git commit -m "Updated products"
git push origin main
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Database connection error" | Check DATABASE_URL in Render env vars |
| "502 Bad Gateway" | Check Render logs, restart service |
| "Products not loading" | Verify DATABASE_URL is set correctly |

---

For detailed guide see: `DEPLOYMENT.md`
