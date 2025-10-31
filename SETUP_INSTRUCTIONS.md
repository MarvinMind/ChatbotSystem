# Setup Instructions

## Quick Start Guide

Your Case Study Interview System is built and running! Follow these steps to configure it with your API keys.

## Current Status

✅ **Application Built**: All code is complete and functional
✅ **Database Initialized**: D1 database schema applied
✅ **Server Running**: Development server active at http://localhost:3000
🔑 **Needs Configuration**: API keys required for full functionality

## Live Development URL

Your application is currently accessible at:
**https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai**

## Required API Keys

### 1. OpenAI API Key
**Purpose**: AI-powered answer validation and draft generation

**How to Get**:
1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the key (starts with `sk-...`)
5. **Estimated Cost**: 
   - Validation: ~$0.01 per question (GPT-4o-mini)
   - Draft generation: ~$0.10 per case study (GPT-4o)

### 2. Resend API Key
**Purpose**: Email delivery to marketing team

**How to Get**:
1. Go to https://resend.com/
2. Sign up for free account (100 emails/day free)
3. Go to API Keys section
4. Create new API key
5. Copy the key (starts with `re_...`)

**Important**: You'll also need to verify your domain or use the default sending domain for testing.

### 3. Marketing Team Email
**Purpose**: Destination for submitted case studies

**Example**: `marketing@yourcompany.com` or your email for testing

## Configuration Steps

### Option 1: For Development (Quick Testing)

1. **Edit the `.dev.vars` file** in `/home/user/webapp/.dev.vars`:
   ```bash
   cd /home/user/webapp
   nano .dev.vars
   ```

2. **Replace the placeholder values**:
   ```
   OPENAI_API_KEY=sk-your-actual-openai-key-here
   RESEND_API_KEY=re_your-actual-resend-key-here
   MARKETING_EMAIL=your-email@example.com
   ```

3. **Restart the server**:
   ```bash
   cd /home/user/webapp
   pm2 restart casestudy-app
   ```

4. **Test the application**: Visit the live URL and try the validation features

### Option 2: For Production Deployment

When you're ready to deploy to Cloudflare Pages:

1. **Set up Cloudflare secrets** (these are secure and encrypted):
   ```bash
   cd /home/user/webapp
   
   # You'll be prompted to enter each key
   npx wrangler pages secret put OPENAI_API_KEY
   npx wrangler pages secret put RESEND_API_KEY
   npx wrangler pages secret put MARKETING_EMAIL
   ```

2. **Create production database**:
   ```bash
   npx wrangler d1 create casestudy-production
   # Copy the database_id to wrangler.jsonc
   ```

3. **Create R2 bucket**:
   ```bash
   npx wrangler r2 bucket create casestudy-uploads
   ```

4. **Deploy**:
   ```bash
   npm run deploy:prod
   ```

## Testing the System

### Test Without API Keys
Even without API keys configured, you can test:
- ✅ Session creation
- ✅ Question navigation
- ✅ Saving answers
- ✅ File uploads
- ✅ Phase progression
- ❌ AI validation (will fail gracefully)
- ❌ Draft generation (requires OpenAI)
- ❌ Email submission (requires Resend)

### Test With API Keys
Once configured, test the full workflow:
1. Start a new session
2. Answer a question with a vague response (e.g., "good results")
3. Click "Validate & Continue"
4. Observe AI pushback with suggestions
5. Improve answer with specific numbers
6. Validate again - should pass
7. Complete all phases
8. Generate draft case study
9. Edit and submit to email

## Troubleshooting

### Server Not Responding
```bash
cd /home/user/webapp
pm2 restart casestudy-app
pm2 logs casestudy-app --nostream
```

### API Key Errors
- Verify keys are correct in `.dev.vars`
- Check OpenAI account has credits
- Verify Resend domain is verified
- Restart server after changing `.dev.vars`

### Database Errors
```bash
cd /home/user/webapp
# Reset local database
rm -rf .wrangler/state/v3/d1
npm run db:migrate:local
```

### File Upload Errors
- Check R2 binding in wrangler.jsonc
- Verify bucket name matches configuration
- For production, ensure R2 bucket exists

## System Architecture

```
┌─────────────────┐
│   Frontend      │  
│  (Tailwind CSS) │  ← User Interface
└────────┬────────┘
         │
    HTTP Requests
         │
┌────────▼────────┐
│   Hono API      │
│ (Cloudflare     │  ← Backend Logic
│   Workers)      │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼───┐  ┌────────┐  ┌─────────┐
│  D1  │  │  R2  │  │ OpenAI │  │ Resend  │
│ (DB) │  │(Files)│  │  (AI)  │  │ (Email) │
└──────┘  └──────┘  └────────┘  └─────────┘
```

## What Happens When You Use It

1. **Consultant starts interview** → Creates session in D1
2. **Consultant answers question** → Saves to D1
3. **Consultant clicks "Validate"** → Sends to OpenAI API → Gets feedback
4. **AI finds issue** → Shows suggestions → Consultant improves answer
5. **Answer approved** → Marks complete in D1 → Moves to next question
6. **All phases complete** → Generates draft with OpenAI GPT-4o
7. **Consultant edits draft** → Saves new version to D1
8. **Consultant submits** → Sends email via Resend → Marketing receives draft

## Next Steps

1. **Get your API keys** (see sections above)
2. **Configure `.dev.vars`** with your keys
3. **Restart the server** with `pm2 restart casestudy-app`
4. **Test the system** with the live URL
5. **Provide feedback** on the user experience
6. **Deploy to production** when ready

## Support

If you need help:
- Check the logs: `pm2 logs casestudy-app`
- Review browser console for frontend errors
- Verify API keys are valid and have credits/quota
- Test API endpoints with curl or Postman

## Development Commands

```bash
# Check server status
pm2 list

# View logs
pm2 logs casestudy-app --nostream

# Restart server
pm2 restart casestudy-app

# Stop server
pm2 stop casestudy-app

# Remove from PM2
pm2 delete casestudy-app

# Rebuild application
npm run build

# Start fresh
pm2 delete casestudy-app
npm run build
pm2 start ecosystem.config.cjs
```

## Questions?

Feel free to ask any questions about:
- Configuration and setup
- API key acquisition
- Testing procedures
- Deployment to production
- Customization and modifications
- Troubleshooting issues

Your Case Study Interview System is ready to go! 🚀
