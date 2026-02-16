# Database Setup Guide

This app now uses **Vercel Postgres** for persistent data storage. Follow this guide to set up the database.

## Why Vercel Postgres?

✅ **Persistent Storage** - Data survives server restarts  
✅ **Production Ready** - Built for scale  
✅ **Easy Integration** - Works seamlessly with Vercel  
✅ **Free Tier Available** - Perfect for small projects  

---

## Setup Options

### Option 1: Deploy to Vercel (Recommended)

This is the easiest way - Vercel handles everything!

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_URL
   git push -u origin main
   ```

2. **Create Vercel Project**
   - Go to https://vercel.com
   - Click "New Project"
   - Import your GitHub repository
   - Click "Deploy" (don't worry about database yet)

3. **Add Postgres Database**
   - In your Vercel project dashboard, go to "Storage" tab
   - Click "Create Database"
   - Select "Postgres"
   - Click "Create"
   - Vercel will automatically add all environment variables!

4. **Initialize Database Schema**
   - In Vercel dashboard, go to "Storage" → Your Postgres database
   - Click "Query" tab
   - Copy and paste the entire content of `schema.sql`
   - Click "Run Query"
   - You should see success messages!

5. **Redeploy**
   - Go to "Deployments" tab
   - Click "..." on latest deployment
   - Click "Redeploy"
   - Your app is now live with a real database! 🎉

---

### Option 2: Local Development with Vercel Dev Database

For testing locally before deploying:

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Link Project**
   ```bash
   vercel link
   ```

4. **Create Storage**
   ```bash
   vercel storage create postgres
   ```

5. **Pull Environment Variables**
   ```bash
   vercel env pull .env.local
   ```

6. **Initialize Database**
   - Go to Vercel dashboard → Storage → Your database
   - Run the `schema.sql` in the Query tab

7. **Run Development Server**
   ```bash
   npm run dev
   ```

---

### Option 3: Use Your Own Postgres Database

If you have your own Postgres database:

1. **Create Database**
   ```sql
   CREATE DATABASE fund_tracker;
   ```

2. **Update .env.local**
   ```env
   POSTGRES_URL="postgresql://username:password@localhost:5432/fund_tracker"
   ```

3. **Run Schema**
   ```bash
   psql -U username -d fund_tracker -f schema.sql
   ```

4. **Start App**
   ```bash
   npm run dev
   ```

---

## Database Schema Overview

### Tables

1. **groups** - Stores group information (boys-group, girls-group)
2. **users** - Stores member information
3. **transactions** - Stores all payment transactions

### Sample Data Included

The `schema.sql` includes:
- 2 pre-configured groups (Boys & Girls)
- 8 sample users per group
- A few sample transactions

You can delete the sample data and start fresh if needed.

---

## Customizing Your Data

### Change User Names

After running schema.sql, you can update users:

```sql
-- Update a user's name
UPDATE users 
SET name = 'New Name', phone = '1234567890'
WHERE id = 1 AND group_id = 'boys-group';

-- Add a new user
INSERT INTO users (group_id, name, phone) 
VALUES ('boys-group', 'New Friend', '9876543210');

-- Delete a user (and their transactions)
DELETE FROM users WHERE id = 5 AND group_id = 'boys-group';
```

### Change Admin Password

```sql
-- First, generate a hash using bcrypt
-- In Node.js console or separate script:
const bcrypt = require('bcryptjs');
bcrypt.hash('your-new-password', 10).then(console.log);

-- Then update in database:
UPDATE groups 
SET admin_password = '$2a$10$YOUR_NEW_HASH_HERE'
WHERE id = 'boys-group';
```

### Clear All Transactions

```sql
-- Delete all transactions for a group
DELETE FROM transactions WHERE group_id = 'boys-group';

-- Or delete everything and start fresh
TRUNCATE transactions;
```

---

## Verifying Database Connection

To test if your database is connected:

1. Run the app
2. Try to login as admin
3. Try to add a transaction
4. Refresh the page - data should persist!

If you see errors:
- Check Vercel logs in dashboard
- Verify environment variables are set
- Make sure schema.sql ran successfully

---

## Production Checklist

Before sharing with friends:

- [ ] Database is set up on Vercel
- [ ] Schema has been initialized
- [ ] Admin password has been changed
- [ ] Sample data removed (or customized)
- [ ] App is deployed and accessible
- [ ] Test adding/viewing transactions
- [ ] Test data persistence (refresh page)

---

## Database Backup

To backup your data from Vercel:

1. Go to Vercel Dashboard → Storage → Your Database
2. Click "Backups" tab
3. Click "Create Backup"
4. Download when needed

Or export via SQL:

```sql
-- Export all transactions
COPY (SELECT * FROM transactions) TO STDOUT WITH CSV HEADER;

-- Export all users
COPY (SELECT * FROM users) TO STDOUT WITH CSV HEADER;
```

---

## Troubleshooting

### "Connection refused" error
- Check if POSTGRES_URL is set correctly
- Verify database is running (Vercel should auto-start)

### "Table does not exist" error
- Run schema.sql in Vercel dashboard
- Make sure you selected the correct database

### "Authentication failed" error
- Check POSTGRES_PASSWORD in environment variables
- Vercel should set these automatically

### Data not persisting
- Confirm you're using Vercel Postgres (not in-memory)
- Check browser console for API errors
- Verify schema was initialized

---

## Migration from In-Memory to Database

If you had the old version running:

1. Your old data was only in memory (lost on restart)
2. New version uses real database (persistent)
3. Start fresh with schema.sql
4. No migration needed - just initialize the database!

---

## Cost & Limits

**Vercel Postgres Free Tier:**
- 256 MB storage
- 60 hours compute per month
- Perfect for friend groups!

For more than ~1000 transactions/month, consider upgrading to Pro ($20/month).

---

**Need Help?** Check Vercel docs: https://vercel.com/docs/storage/vercel-postgres
