# How to Push to GitHub and Deploy

## The Problem
The sandbox bot doesn't have write permissions to push to your GitHub repository.

## The Solution
You need to pull the changes from the sandbox to your local machine, then push to GitHub.

---

## ✅ Easy Method: Pull and Push

### Step 1: On Your Local Machine

Open a terminal and run:

```bash
# Navigate to your local webapp directory
cd /path/to/your/local/webapp

# Fetch the latest changes from GitHub
git fetch origin

# Pull the latest commits
git pull origin main

# You should see these 5 new commits:
# 0d65fa3 - Add production deployment guide
# 3246b66 - Add test data seed file
# 3bb3e05 - Add comprehensive current status report
# 905abfe - Fix JavaScript syntax error in submitDraft function
# 70bd804 - Add recovery report - questions.ts restored

# Push to GitHub (if they're not already there)
git push origin main
```

### Step 2: Wait for GitHub Actions

Once pushed, GitHub Actions will automatically deploy to:
**https://renoir-casestudy-system.pages.dev/**

Monitor the deployment:
- Go to: https://github.com/RenoirGroup/renoir-case-study-chatbot/actions
- Watch the "Deploy to Cloudflare Pages" workflow
- Takes about 3-5 minutes

### Step 3: Apply Database Migrations

After deployment succeeds:

```bash
# Apply the new migrations
npx wrangler d1 migrations apply casestudy-production

# You should see:
# - 0003_add_pm_boss_email.sql ✅
# - 0004_add_settings_table.sql ✅
```

### Step 4: Load Test Users (Optional but Recommended)

```bash
# Option A: Load full seed data (users + sample projects)
npx wrangler d1 execute casestudy-production --file=./seed-test-data.sql

# Option B: Just load users (minimal)
npx wrangler d1 execute casestudy-production --command="
INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES
(2, 'john.smith@renoirgroup.com', 'John Smith', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', datetime('now')),
(3, 'sarah.jones@renoirgroup.com', 'Sarah Jones', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', datetime('now'))
"
```

### Step 5: Test Production

Visit: **https://renoir-casestudy-system.pages.dev/**

Login with:
- **PM Account**: john.smith@renoirgroup.com / password123
- **Admin Account**: keith.symondson@renoirgroup.com / admin123

Test:
- ✅ Page loads (no spinning circle)
- ✅ Can create new project
- ✅ Section 5 shows 4 upload questions
- ✅ Section 3 shows MAT questions
- ✅ Admin can access Settings

---

## 🎯 What's Being Deployed

### Bug Fixes
1. **JavaScript syntax error fixed** - No more spinning circle
2. **questions.ts restored** - All sections working
3. **Test users added** - Project creation works

### Features (Already Deployed Previously)
1. Admin Settings panel
2. Email with attachments
3. PM boss email prompt
4. Dynamic MAT questions
5. Comprehensive draft generation

---

## 📋 Test Accounts

All passwords: `password123`

| Email | Role |
|-------|------|
| keith.symondson@renoirgroup.com | Admin |
| john.smith@renoirgroup.com | PM |
| sarah.jones@renoirgroup.com | PM |
| michael.brown@renoirgroup.com | PM |
| emma.wilson@renoirgroup.com | Operations Manager |
| lisa.anderson@renoirgroup.com | Marketing Manager |

---

## ❓ If Git Pull Doesn't Show New Commits

If `git pull` says "Already up to date", the commits might already be in your repository. Check with:

```bash
git log --oneline -10
```

Look for these commits:
- `0d65fa3` - Add production deployment guide
- `905abfe` - Fix JavaScript syntax error
- `70bd804` - Add recovery report

If you see them, the code is already in GitHub! Just:
1. Check GitHub Actions: https://github.com/RenoirGroup/renoir-case-study-chatbot/actions
2. If deployment already ran, proceed to Step 3 (Apply migrations)

---

## 🆘 Alternative: Manual Deployment from Sandbox

If you have access to your Cloudflare account credentials:

```bash
# Login to wrangler (will prompt for Cloudflare login)
npx wrangler login

# Deploy directly
cd /home/user/webapp
npm run build
npx wrangler pages deploy dist --project-name=renoir-casestudy-system
```

---

## 📞 Need Help?

**Check these in order:**

1. **GitHub Actions Status**: https://github.com/RenoirGroup/renoir-case-study-chatbot/actions
   - See if deployment is running or failed
   - Check error logs if failed

2. **Cloudflare Dashboard**: https://dash.cloudflare.com/
   - Go to Pages → renoir-casestudy-system
   - Check latest deployment status

3. **Local Git Status**: 
   ```bash
   git status
   git log --oneline -10
   ```

---

## ✅ Summary

**Simplest Path:**
1. `cd /path/to/your/local/webapp`
2. `git pull origin main`
3. `git push origin main` (if needed)
4. Wait for GitHub Actions (~3-5 min)
5. Apply migrations
6. Test production

**That's it!** 🚀
