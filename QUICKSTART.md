# 🚀 Quick Start Guide - 5 Minutes

## Your App is LIVE!

**Access it now**: https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai

---

## ⚡ Try It Right Now (No Setup Needed)

1. **Click the URL above**
2. **Enter your name and email**
3. **Click "Start New Interview"**
4. **See all 35+ questions across 7 phases**
5. **Try answering a question and saving it**

**Note**: AI validation won't work yet (needs API keys), but everything else works!

---

## 🔑 Enable AI Features (15 mins)

### 1. Get OpenAI API Key
- Visit: https://platform.openai.com/api-keys
- Create account & generate key
- Cost: ~$0.01/validation, ~$0.10/draft

### 2. Get Resend API Key
- Visit: https://resend.com/
- Sign up (free: 100 emails/day)
- Create API key

### 3. Configure Keys

Open terminal and edit the file:
```bash
cd /home/user/webapp
nano .dev.vars
```

Replace these lines:
```
OPENAI_API_KEY=your-openai-api-key-here
RESEND_API_KEY=your-resend-api-key-here
MARKETING_EMAIL=marketing@yourcompany.com
```

Save: `Ctrl+X`, then `Y`, then `Enter`

### 4. Restart Server
```bash
pm2 restart casestudy-app
```

### 5. Test AI Validation
- Go back to the app
- Answer a question vaguely: "Good results"
- Click "Validate & Continue"
- See AI push back with suggestions!

---

## 📊 What You Can Do

### Without API Keys ✅
- Create sessions
- Navigate 7 phases
- Answer 35+ questions
- Upload files
- Save progress
- Resume later
- Rule-based validation

### With API Keys ⭐
- **AI validation** (smart pushback on vague answers)
- **Draft generation** (auto-create case study)
- **Email submission** (send to marketing team)

---

## 🎯 Example Test Flow

1. **Start**: Enter "John Smith" / "john@example.com"
2. **Phase 1, Question 1**: "What is the client's name?"
   - Try: "Shell" → Validation fails (too short)
   - Try: "Shell UK SOV (Shell Plc - UK Upstream Operations)" → Passes ✅

3. **Phase 5, Question 4**: "List percentage improvements"
   - Try: "We had good results" → AI pushes back 🤖
   - Try: "Safety compliance: +28%, Efficiency: +23%" → AI approves ✅

4. **Upload File**: Phase 1, last question
   - Click "Choose Files"
   - Upload any document
   - See confirmation ✅

5. **Generate Draft**: Complete all phases → Click "Generate Draft"
   - Wait 1-2 minutes
   - Review AI-generated case study
   - Edit as needed
   - Submit to marketing

---

## 📁 Important Files

- **README.md** - Full documentation
- **SETUP_INSTRUCTIONS.md** - Detailed API key setup
- **SUMMARY.md** - What's been built
- **QUICKSTART.md** - This file!

---

## 🆘 Need Help?

### Server Issues
```bash
pm2 list                    # Check status
pm2 logs casestudy-app      # View logs
pm2 restart casestudy-app   # Restart
```

### Can't Access App
- URL: https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai
- Server must be running: `pm2 list`
- Port 3000 must be open

### API Key Issues
- Edit: `nano /home/user/webapp/.dev.vars`
- Format: `OPENAI_API_KEY=sk-...` (no quotes)
- Restart after changes: `pm2 restart casestudy-app`

### Validation Not Working
- Need OpenAI API key configured
- Check logs: `pm2 logs casestudy-app`
- Verify key starts with `sk-`

---

## 🎓 Full Documentation

For complete details, see:
- **README.md** - Architecture, deployment, API docs
- **SETUP_INSTRUCTIONS.md** - Step-by-step configuration
- **SUMMARY.md** - Feature overview and workflow

---

## ✨ Next Steps

1. **Test the app** (works now without API keys!)
2. **Get API keys** (15 mins)
3. **Configure and restart** (2 mins)
4. **Try AI validation** (see the magic! 🤖)
5. **Create your first case study** (30 mins)
6. **Deploy to production** (when ready)

---

**Ready? Go to**: https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai 🚀
