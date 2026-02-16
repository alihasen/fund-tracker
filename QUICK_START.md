# Quick Setup Guide - Fund Tracker

## 🚀 Get Started in 5 Minutes

### Option A: Deploy to Vercel (Recommended - Full Database)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_URL
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Click "New Project" → Import your repo
   - Click "Deploy"

3. **Add Database**
   - In Vercel dashboard → "Storage" → "Create Database"
   - Select "Postgres" → Click "Create"

4. **Initialize Database**
   - Go to Storage → Your Database → "Query" tab
   - Copy/paste entire `schema.sql` file
   - Click "Run Query"

5. **Redeploy**
   - Deployments → "..." → "Redeploy"
   - Done! 🎉

### Option B: Local Testing (No Database Yet)

1. **Install**
   ```bash
   npm install
   ```

2. **Run**
   ```bash
   npm run dev
   ```

3. **View**
   - Go to http://localhost:3000
   - You'll see UI but database operations won't work yet

**To add database locally:** See `DATABASE_SETUP.md`

---

## 📝 Quick Customization

### Change User Names

**Before deploying:** Edit `schema.sql` file:

```sql
INSERT INTO users (group_id, name, phone) VALUES
    ('boys-group', 'Your Name 1', '9876543210'),
    ('boys-group', 'Your Name 2', '9876543211'),
    -- Change these names...
```

**After deploying:** Use SQL in Vercel dashboard:

```sql
UPDATE users 
SET name = 'New Name'
WHERE id = 1 AND group_id = 'boys-group';
```

### Change Password

Generate hash:
```javascript
const bcrypt = require('bcryptjs');
bcrypt.hash('your-new-password', 10).then(console.log);
```

Update in Vercel SQL Query:
```sql
UPDATE groups 
SET admin_password = '$2a$10$YOUR_NEW_HASH'
WHERE id = 'boys-group';
```

---

## 🌐 Full Deployment Guide

See the beginning of this file for quick Vercel deployment!

**For detailed database setup:** Read `DATABASE_SETUP.md`

**Summary:**
1. Push to GitHub
2. Deploy on Vercel
3. Add Postgres database in Vercel
4. Run schema.sql in Query tab
5. Redeploy
6. Share URL with friends! 🎉

---

## 💡 How to Use

### Admin Features:
- ✅ Add transactions
- ✅ Delete transactions  
- ✅ View all data

### Viewer Features (Anyone):
- ✅ View all transactions
- ✅ Filter by month
- ✅ Filter by person
- ✅ See individual totals

---

## 🎨 Current Groups

1. **Boys Fund Collection** - Blue Theme
2. **Girls Fund Collection** - Pink Theme

Both groups are separate with their own:
- Members
- Transactions
- Admin password

---

## 📱 Features

- Responsive design (works on phone/tablet/desktop)
- Real-time calculations
- Easy filtering
- Clean, modern UI
- Secure admin login

---

## ⚠️ Important Notes

1. **Database Required**: App needs Vercel Postgres for data persistence

2. **Default Password**: Change `admin123` before sharing!

3. **Separate Groups**: Boys and girls groups have separate data and passwords

4. **Free Tier**: Vercel Postgres free tier is perfect for friend groups (256MB storage)

---

## 🆘 Need Help?

**Database Issues?**
- Read `DATABASE_SETUP.md` for complete guide
- Make sure you ran schema.sql in Vercel
- Check environment variables are set

**Common Commands:**
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Run production build
```

**Common Issues:**
- **Port 3000 in use?** → `npm run dev -- -p 3001`
- **Database errors?** → Run schema.sql in Vercel dashboard
- **Dependencies error?** → Delete `node_modules`, run `npm install`

---

**Happy tracking! 💰**
