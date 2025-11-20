# GitHub Actions Deployment Setup

This guide will help you set up automatic deployment to Cloudflare Pages using GitHub Actions.

## Overview

Once configured, every push to the `main` branch will automatically:
1. Build the application
2. Deploy to Cloudflare Pages
3. Show deployment status in GitHub

## Step 1: Add GitHub Secrets

You need to add two secrets to your GitHub repository:

### **1.1: Get Your Cloudflare Account ID**

Your account ID is: `64eafbdb81651010ebdd24644fa3e2fd`

### **1.2: Get Your Cloudflare API Token**

You already have this: `UNY8vabHs4JqK0dqnpz4HKgw2IiVrX8XxT566SfU`

(This is the token you created earlier for your personal account keithsymondson@gmail.com)

### **1.3: Add Secrets to GitHub**

1. **Go to your GitHub repository**: https://github.com/RenoirGroup/ChatbotSystem

2. **Click on "Settings"** (top menu)

3. **In the left sidebar**, click "Secrets and variables" → "Actions"

4. **Click "New repository secret"**

5. **Add the first secret**:
   - **Name**: `CLOUDFLARE_API_TOKEN`
   - **Value**: `UNY8vabHs4JqK0dqnpz4HKgw2IiVrX8XxT566SfU`
   - Click "Add secret"

6. **Add the second secret**:
   - **Name**: `CLOUDFLARE_ACCOUNT_ID`
   - **Value**: `64eafbdb81651010ebdd24644fa3e2fd`
   - Click "Add secret"

## Step 2: Push the GitHub Actions Workflow

The workflow file is already created at `.github/workflows/deploy.yml`. You just need to push it to GitHub.

### **Option A: If you have git push access**

From the sandbox or your local machine:

```bash
cd /path/to/webapp
git add .github/workflows/deploy.yml
git commit -m "Add GitHub Actions deployment workflow"
git push origin main
```

### **Option B: Manual upload via GitHub web UI**

1. Go to: https://github.com/RenoirGroup/ChatbotSystem
2. Navigate to the repository root
3. Click "Add file" → "Create new file"
4. Name it: `.github/workflows/deploy.yml`
5. Copy the contents from `/home/user/webapp/.github/workflows/deploy.yml`
6. Commit the file

## Step 3: Trigger First Deployment

Once the workflow file is in GitHub and secrets are set up:

### **Option A: Push any change**

```bash
# Make any small change (like updating README)
git add .
git commit -m "Trigger deployment"
git push origin main
```

### **Option B: Manual trigger from GitHub UI**

1. Go to: https://github.com/RenoirGroup/ChatbotSystem/actions
2. Click on "Deploy to Cloudflare Pages" workflow
3. Click "Run workflow" button
4. Select branch "main"
5. Click "Run workflow"

## Step 4: Monitor Deployment

1. **Go to Actions tab**: https://github.com/RenoirGroup/ChatbotSystem/actions
2. **Click on the running workflow** to see live logs
3. **Wait for completion** (usually 2-3 minutes)
4. **Check deployment URL** in the logs

## Verification

After successful deployment:

1. **Check the site**: https://renoir-casestudy-system.pages.dev/
2. **Test file upload**: Upload a file in Section 5
3. **Test email submission**: Complete a draft and submit with PM boss email

## Troubleshooting

### **Error: "Secret not found"**

- Make sure you added both secrets exactly as named above
- Secret names are case-sensitive
- Check spelling: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`

### **Error: "Authentication failed"**

- Your API token might have expired
- Generate a new token from Cloudflare Dashboard
- Update the `CLOUDFLARE_API_TOKEN` secret

### **Error: "Project not found"**

- The project name in deploy.yml should be: `renoir-casestudy-system`
- Check that this project exists in your Cloudflare account

### **Build fails**

- Check the GitHub Actions logs for specific error
- Might need to clear node_modules and rebuild
- Check package.json for any issues

## Benefits of GitHub Actions

✅ **No local wrangler issues** - Runs on Linux in GitHub  
✅ **Automatic deployment** - Push code, deployment happens  
✅ **Deployment history** - See all deployments in GitHub  
✅ **Rollback capability** - Re-run any previous successful workflow  
✅ **Status badges** - Show build status in README  
✅ **Team collaboration** - Anyone with push access can deploy  

## Manual Deployment (If Needed)

If you ever need to deploy manually without GitHub Actions:

```bash
# From a Linux machine or WSL
npm run build
npx wrangler pages deploy dist --project-name renoir-casestudy-system
```

## Security Notes

- ✅ API tokens are stored securely as GitHub secrets
- ✅ Secrets are not visible in logs
- ✅ Only repository admins can view/edit secrets
- ✅ Actions have minimal permissions (just deployment)

## Next Steps

After successful deployment:

1. **Apply database migration** (if not done yet):
   ```bash
   npx wrangler d1 migrations apply casestudy-production --remote
   ```
   Or use the D1 API directly (I can help with this)

2. **Test the email feature**:
   - Complete a case study
   - Upload files
   - Submit with PM boss email
   - Check both recipients receive email with attachments

3. **Monitor for issues**:
   - Check Cloudflare Pages logs
   - Check Resend dashboard for email delivery
   - Test with real data

## Support

If you encounter issues:
1. Check GitHub Actions logs for error messages
2. Check this document for troubleshooting steps
3. Verify secrets are set correctly in GitHub
4. Ensure API token has correct permissions

---

**Once set up, deployment is as simple as: `git push origin main`** 🚀
