# Quick Start: Deploy via GitHub Actions

## 🎯 What You Need To Do (5 Minutes)

### **Step 1: Add Secrets to GitHub** (2 minutes)

1. Go to: https://github.com/RenoirGroup/ChatbotSystem/settings/secrets/actions
2. Click "New repository secret"
3. Add **first secret**:
   - Name: `CLOUDFLARE_API_TOKEN`
   - Value: `UNY8vabHs4JqK0dqnpz4HKgw2IiVrX8XxT566SfU`
4. Add **second secret**:
   - Name: `CLOUDFLARE_ACCOUNT_ID`  
   - Value: `64eafbdb81651010ebdd24644fa3e2fd`

### **Step 2: Upload Workflow File** (2 minutes)

**Option A: Via GitHub Web UI** (Easiest if git push isn't working):

1. Go to: https://github.com/RenoirGroup/ChatbotSystem
2. Click "Add file" → "Create new file"
3. Type filename: `.github/workflows/deploy.yml`
4. Copy and paste this content:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches:
      - main
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    name: Deploy to Cloudflare Pages
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build project
        run: npm run build
      
      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy dist --project-name=renoir-casestudy-system
```

5. Click "Commit new file"

**Option B: Via Git Push** (If you can get git push working):

The workflow file is already committed in the sandbox. Just need to push to GitHub.

### **Step 3: Trigger Deployment** (1 minute)

1. Go to: https://github.com/RenoirGroup/ChatbotSystem/actions
2. Click "Deploy to Cloudflare Pages" workflow
3. Click "Run workflow" button
4. Select "main" branch
5. Click green "Run workflow" button
6. Watch it deploy! (takes 2-3 minutes)

## ✅ That's It!

Once the workflow completes, your email feature will be live at:
- https://renoir-casestudy-system.pages.dev/

## 🧪 Test It

1. Login to the site
2. Upload files in Section 5
3. Generate draft
4. Click "Submit to Marketing Team"
5. Enter PM boss email when prompted
6. Check both emails receive the draft with attachments!

## 🚀 Future Deployments

After this initial setup, deployment is automatic:
- Any push to `main` branch triggers deployment
- Or manually trigger from GitHub Actions tab

---

**Need help?** Check `GITHUB_ACTIONS_SETUP.md` for detailed troubleshooting.
