# GitHub Setup Guide

## Step 1: Initialize Git Repository (Already Done Below)

The repository will be initialized automatically. Skip to Step 2.

## Step 2: Create GitHub Repository

1. Go to [https://github.com/new](https://github.com/new)
2. Fill in the repository details:
   - **Repository name**: `rapid-revver-payslip`
   - **Description**: Employee Payslip Management System for Rapid Revver
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Click **"Create repository"**

## Step 3: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote repository (replace YOUR-USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR-USERNAME/rapid-revver-payslip.git

# Push the code to GitHub
git branch -M main
git push -u origin main
```

## Step 4: Verify Upload

1. Refresh your GitHub repository page
2. You should see all your project files
3. Verify that `.env` is NOT visible (it should be ignored)

## Important Security Notes

✅ **What's Included in Git:**
- All source code files
- Package.json and dependencies list
- README and documentation
- Database schema files
- .env.example (template)

❌ **What's NOT Included (Protected):**
- `.env` file (contains secrets)
- `node_modules/` (dependencies)
- Build files and logs
- Any sensitive data

## Collaborating

To clone this repository on another machine:

```bash
git clone https://github.com/YOUR-USERNAME/rapid-revver-payslip.git
cd rapid-revver-payslip
npm install
cd client && npm install
cd ..
cp .env.example .env
# Edit .env with your Supabase credentials
npm run dev
```

## Deployment Options

### Option 1: Vercel (Recommended for Next.js/React)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on every push

### Option 2: Netlify
1. Connect GitHub repository
2. Set build command: `cd client && npm run build`
3. Set publish directory: `client/build`
4. Add environment variables

### Option 3: Railway/Render (For Full-Stack)
1. Connect GitHub repository
2. Configure both frontend and backend services
3. Add DATABASE_URL and other environment variables
4. Deploy

## Updating Your Repository

After making changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

## Branch Strategy (Optional)

For team collaboration:

```bash
# Create a development branch
git checkout -b development

# Make changes and push
git push -u origin development

# Create pull requests on GitHub to merge to main
```
