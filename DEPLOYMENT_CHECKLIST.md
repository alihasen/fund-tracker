# Deployment Checklist ✅

Use this checklist when deploying your Fund Tracker app to production.

## Pre-Deployment

- [ ] Code is committed to GitHub
- [ ] You have a Vercel account
- [ ] You've customized user names in `schema.sql`
- [ ] You've decided on a new admin password

## Vercel Deployment Steps

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial deployment"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Create Vercel Project
- [ ] Go to https://vercel.com/new
- [ ] Click "Import Git Repository"
- [ ] Select your fund-tracker repository
- [ ] Leave all settings as default
- [ ] Click "Deploy"
- [ ] Wait for deployment to complete (~2 minutes)

### 3. Add Postgres Database
- [ ] Go to your project dashboard
- [ ] Click "Storage" tab
- [ ] Click "Create Database"
- [ ] Select "Postgres"
- [ ] Choose a name (e.g., "fund-tracker-db")
- [ ] Select region (choose closest to your location)
- [ ] Click "Create"
- [ ] Wait for database creation (~1 minute)

**✅ Environment variables are automatically added!**

### 4. Initialize Database Schema
- [ ] In Vercel dashboard, go to Storage
- [ ] Click on your Postgres database
- [ ] Click "Query" tab
- [ ] Open your local `schema.sql` file
- [ ] Copy the ENTIRE contents
- [ ] Paste into Vercel query editor
- [ ] Click "Run Query"
- [ ] Verify success message appears

### 5. Update Admin Password (IMPORTANT!)
- [ ] Generate new password hash:
  ```bash
  node -e "require('bcryptjs').hash('YOUR_NEW_PASSWORD', 10).then(console.log)"
  ```
- [ ] Copy the hash output
- [ ] In Vercel Query tab, run:
  ```sql
  UPDATE groups 
  SET admin_password = 'PASTE_HASH_HERE'
  WHERE id = 'boys-group';
  
  UPDATE groups 
  SET admin_password = 'PASTE_HASH_HERE'
  WHERE id = 'girls-group';
  ```

### 6. Redeploy with Database
- [ ] Go to "Deployments" tab
- [ ] Click "..." on the latest deployment
- [ ] Click "Redeploy"
- [ ] Wait for redeployment

### 7. Test Your Deployment
- [ ] Click "Visit" to open your live site
- [ ] Click on "Boys Fund Collection"
- [ ] Click "Admin Login"
- [ ] Enter your NEW password
- [ ] Verify you can login
- [ ] Try adding a transaction
- [ ] Refresh the page
- [ ] Verify transaction is still there (data persists!)
- [ ] Repeat for "Girls Fund Collection"

## Post-Deployment

### Share with Friends
- [ ] Copy your Vercel URL (e.g., `https://fund-tracker-xyz.vercel.app`)
- [ ] Share with your group members
- [ ] Tell them they can VIEW data without login
- [ ] Share the admin password only with trusted admins

### Customize Your Data
- [ ] Remove sample transactions (if you want to start fresh):
  ```sql
  DELETE FROM transactions;
  ```
- [ ] Update user names to real names:
  ```sql
  UPDATE users 
  SET name = 'Real Name', phone = '9876543210'
  WHERE id = 1 AND group_id = 'boys-group';
  ```

### Set Up for Wife's Friend Group
- [ ] Share the same URL with them
- [ ] Tell them to use "Girls Fund Collection"
- [ ] Share the girls group admin password separately
- [ ] Their data is completely separate from boys group

## Ongoing Maintenance

### Backup Data
- [ ] In Vercel → Storage → Your DB → "Backups" tab
- [ ] Enable automatic backups
- [ ] Or manually create backups before major changes

### Monitor Usage
- [ ] Check Vercel dashboard for usage stats
- [ ] Free tier includes:
  - 256 MB database storage
  - 60 hours compute/month
  - Perfect for ~8 people, ~100 transactions/month

### Update App
When you make code changes:
```bash
git add .
git commit -m "Description of changes"
git push
```
Vercel auto-deploys on push! 🚀

## Troubleshooting

### "Database connection failed"
- Verify database was created in Vercel
- Check that environment variables are set
- Redeploy the app

### "Table does not exist"
- Run schema.sql in Vercel Query tab
- Make sure you copied the ENTIRE file

### "Login not working"
- Verify you updated the password hash correctly
- Check browser console for errors
- Try the default password: admin123 (if you haven't changed it)

### "Data not saving"
- Verify schema.sql ran successfully
- Check Vercel function logs for errors
- Make sure you redeployed after adding database

## Security Checklist

- [ ] Admin password changed from default
- [ ] `.env.local` not committed to GitHub
- [ ] Only trusted people have admin credentials
- [ ] Database is only accessible via Vercel (not public)

## Success Indicators

✅ You can login with new password
✅ You can add transactions
✅ Transactions persist after page refresh
✅ Different groups have separate data
✅ Friends can view data without login
✅ App loads quickly

---

## Need Help?

- **Database Issues**: See `DATABASE_SETUP.md`
- **Code Issues**: Check GitHub issues or README
- **Vercel Issues**: https://vercel.com/docs

---

**Congratulations!** 🎉 Your Fund Tracker is now live and tracking real data!
