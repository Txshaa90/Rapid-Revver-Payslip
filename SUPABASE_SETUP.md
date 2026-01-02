# Supabase Setup Guide for Rapid Revver Payslip System

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click **"New Project"**
4. Fill in the details:
   - **Name**: Rapid Revver Payslip
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to your location
   - **Pricing Plan**: Free tier is fine for development
5. Click **"Create new project"** and wait for it to initialize (~2 minutes)

## Step 2: Get Your Database Connection String

1. In your Supabase project dashboard, go to **Settings** (gear icon in sidebar)
2. Click on **Database** in the left menu
3. Scroll down to **Connection string** section
4. Copy the **Connection string** (URI format)
   - It looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`
5. Replace `[YOUR-PASSWORD]` with the database password you created in Step 1

## Step 3: Run the Database Schema

1. In your Supabase dashboard, click on **SQL Editor** in the left sidebar
2. Click **"New query"**
3. Copy the entire contents of `server/database/schema-postgres.sql`
4. Paste it into the SQL editor
5. Click **"Run"** to execute the schema
6. You should see success messages for all tables created

## Step 4: Configure Your Local Environment

1. In your project root, update the `.env` file:

```env
# Supabase Database URL (replace with your actual connection string)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Disable Demo Mode
DEMO_MODE=false

# Environment
NODE_ENV=development
PORT=5000
```

2. Replace:
   - `[YOUR-PASSWORD]` with your Supabase database password
   - `[YOUR-PROJECT-REF]` with your project reference (from the connection string)
   - `JWT_SECRET` with a random secure string

## Step 5: Test the Connection

1. Stop your current server (Ctrl+C)
2. Restart the server:
   ```bash
   npm run server
   ```
3. You should see "Server running on port 5000" without any database errors
4. Try logging in with the default admin credentials:
   - Email: `admin@rapidrevver.com`
   - Password: `admin123`

## Step 6: Verify Everything Works

1. Login to the admin dashboard
2. Try adding a new employee
3. Generate a payslip
4. Check your Supabase dashboard **Table Editor** to see the data

## Troubleshooting

### Connection Errors
- Verify your DATABASE_URL is correct
- Check that your IP is allowed (Supabase allows all IPs by default)
- Ensure the database password is correct

### Schema Errors
- Make sure you ran the entire schema-postgres.sql file
- Check the SQL Editor for any error messages

### Authentication Issues
- Verify JWT_SECRET is set in .env
- Make sure DEMO_MODE is set to false

## Security Notes

- **Never commit your `.env` file to Git** (it's already in .gitignore)
- Change the default admin password after first login
- Use a strong JWT_SECRET in production
- Enable Row Level Security (RLS) in Supabase for production use

## Next Steps

Once everything is working:
1. Push your code to GitHub (see GITHUB_SETUP.md)
2. Consider deploying to Vercel or Netlify
3. Set up environment variables in your hosting platform
4. Enable Supabase Row Level Security for production
