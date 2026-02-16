# Fund Tracker App

A Next.js application for tracking monthly fund collections from groups of friends. Built with TypeScript, Tailwind CSS, and Next.js 15.

## Features

- 🔐 **Admin Authentication** - Secure login for managing transactions
- 👥 **Multiple Groups** - Support for different groups (Boys & Girls with different themes)
- 💰 **Transaction Tracking** - Add, view, and delete transactions
- 📊 **Smart Filtering** - View all transactions, filter by month, or filter by person
- 📱 **Responsive Design** - Works on all devices
- 🎨 **Themed UI** - Blue theme for boys group, pink theme for girls group
- 📈 **Statistics** - View total contributions per person and grand totals
- 📅 **Monthly Views** - Track contributions month-by-month

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: JWT with HTTP-only cookies
- **Backend**: Next.js API Routes
- **Database**: Vercel Postgres (PostgreSQL)
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   cd fund-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up database**
   
   **For Quick Start (Local Testing):**
   - You can skip database setup initially
   - The app will show errors but you can see the UI
   
   **For Production (Vercel):**
   - Follow the complete guide in `DATABASE_SETUP.md`
   - TL;DR: Deploy to Vercel → Add Postgres Storage → Run schema.sql
   
   **For Local Development with Database:**
   - See `DATABASE_SETUP.md` for full instructions
   - Option 1: Use Vercel dev database
   - Option 2: Use local Postgres

4. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local`:
   - For local testing without DB: Just set `JWT_SECRET`
   - For production: Vercel auto-populates database vars
   - For local with DB: Add your `POSTGRES_URL`

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Default Login Credentials

- **Password**: `admin123`
- You should change this in production - see Customization section below

## Project Structure

```
fund-tracker/
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── transactions/  # Transaction CRUD operations
│   │   └── users/         # User management
│   ├── group/
│   │   └── [groupId]/     # Dynamic group pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── lib/
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database operations (Postgres)
│   ├── data.ts           # Legacy in-memory storage (not used)
│   └── utils.ts          # Helper functions
├── types/
│   └── index.ts          # TypeScript type definitions
├── schema.sql            # Database schema
├── DATABASE_SETUP.md     # Complete database setup guide
└── public/               # Static assets
```

## How to Use

### For Viewers (Non-Admin)

1. Go to the home page
2. Click on a group (Boys or Girls)
3. View all transactions, filter by month or by person
4. See statistics for each member

### For Admin

1. Click on a group
2. Click "Admin Login" button
3. Enter password (default: `admin123`)
4. Now you can:
   - Add new transactions
   - Delete existing transactions
   - All the viewing features

## Customization

### Adding/Editing Users

**Option 1: Via SQL (Recommended)**

Connect to your database and run:

```sql
-- Add a user
INSERT INTO users (group_id, name, phone) 
VALUES ('boys-group', 'Your Name', '1234567890');

-- Update a user
UPDATE users 
SET name = 'New Name', phone = '9876543210'
WHERE id = 1 AND group_id = 'boys-group';

-- Delete a user
DELETE FROM users WHERE id = 5 AND group_id = 'boys-group';
```

**Option 2: Via Code (For Initial Setup)**

Edit `schema.sql` before running it:

```sql
INSERT INTO users (group_id, name, phone) VALUES
    ('boys-group', 'Your Name 1', '9876543210'),
    ('boys-group', 'Your Name 2', '9876543211'),
    -- Add more...
```

### Changing the Admin Password

1. Generate a bcrypt hash:
   ```javascript
   const bcrypt = require('bcryptjs');
   bcrypt.hash('your-new-password', 10).then(console.log);
   ```

2. Update in database:
   ```sql
   UPDATE groups 
   SET admin_password = '$2a$10$YOUR_NEW_HASH_HERE'
   WHERE id = 'boys-group';
   ```

Or update in `schema.sql` before initial setup.

## Deployment to Vercel

**Complete Step-by-Step Guide:**

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_URL
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js
   - Click "Deploy"

3. **Add Postgres Database**
   - In project dashboard, go to "Storage" tab
   - Click "Create Database"
   - Select "Postgres"
   - Click "Create"
   - Environment variables are added automatically! ✨

4. **Initialize Database Schema**
   - Go to Storage → Your Postgres database
   - Click "Query" tab
   - Copy entire content of `schema.sql`
   - Click "Run Query"

5. **Redeploy** (to use new database)
   - Go to "Deployments" tab
   - Click "..." → "Redeploy"

6. **Done!** 🎉
   - Your app is live with persistent database
   - Share the URL with friends!

**Detailed Guide:** See `DATABASE_SETUP.md`

## Important Notes for Production

✅ **Database is Now Persistent!**

The app now uses **Vercel Postgres** which means:
- ✅ Data survives server restarts
- ✅ Production-ready
- ✅ Automatic backups
- ✅ Scales with your needs

**Before Going Live:**

1. **Set Up Database**: Follow `DATABASE_SETUP.md`
2. **Change Password**: Update admin password from default `admin123`
3. **Customize Users**: Edit user names in `schema.sql` or via SQL
4. **Test Everything**: Add/view/delete transactions to verify database works

**Security:**
- Change `JWT_SECRET` to a random string (Vercel generates one)
- Update admin passwords for both groups
- Never commit `.env.local` to version control

## Database Integration (Optional)

To add persistent storage with Vercel Postgres:

1. **Install Vercel Postgres**
   ```bash
   npm install @vercel/postgres
   ```

2. **Create tables** (SQL schema):
   ```sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     group_id VARCHAR(255),
     name VARCHAR(255),
     phone VARCHAR(20),
     email VARCHAR(255)
   );

   CREATE TABLE transactions (
     id SERIAL PRIMARY KEY,
     group_id VARCHAR(255),
     user_id INTEGER REFERENCES users(id),
     amount DECIMAL(10,2),
     date DATE,
     month VARCHAR(7),
     notes TEXT
   );
   ```

3. **Update `/lib/data.ts`** to use SQL queries instead of in-memory arrays

## Features to Add (Future Enhancements)

- [ ] Export transactions to Excel/PDF
- [ ] Email notifications for payment reminders
- [ ] Multiple admin accounts
- [ ] Transaction history with edit capability
- [ ] Bulk import transactions from CSV
- [ ] Payment status tracking (paid/pending)
- [ ] Automatic monthly reminders
- [ ] Charts and analytics
- [ ] Dark mode

## Support

For issues or questions, please contact the developer or create an issue in the repository.

## License

This project is for personal use. Modify and use as needed for your friend groups!

---

Made with ❤️ for tracking friend group funds
