# Email Submission with File Attachments

## Overview

The Case Study Interviewer now supports sending draft submissions via email with:
- **Multiple recipients**: Marketing team + PM's manager/boss
- **File attachments**: All uploaded files (PDFs, PPTs, etc.) from Section 5
- **Flexible addressing**: PM boss email collected at submission time

## How It Works

### 1. **User Flow**

When a PM submits a case study draft:

1. **Prompt for PM's Boss Email**:
   - User clicks "Submit to Marketing Team"
   - System prompts: "Please enter the email address of the PM's manager/boss..."
   - Field is optional - leave blank if not applicable
   - Email validation occurs before submission

2. **Confirmation**:
   - System shows: "This will submit to marketing team and PM's manager (email)"
   - User confirms submission

3. **Email Sent**:
   - Marketing team ALWAYS receives copy
   - PM's boss receives copy (if email provided)
   - All uploaded files attached automatically

### 2. **Technical Implementation**

#### **Backend Changes** (`src/index.tsx`):

**Updated `sendEmailViaResend` function**:
- Now accepts `pmBossEmail` parameter
- Accepts `attachments` array
- Builds recipient list dynamically
- Attaches files in base64 format

**Updated `/api/draft/submit` endpoint**:
```typescript
// Retrieves files from R2 bucket
// Converts to base64 for email attachment
// Sends to multiple recipients
// Updates project with PM boss email
```

#### **Frontend Changes** (`public/static/app.js`):

**Updated `submitDraft()` function**:
- Prompts for PM boss email
- Validates email format
- Sends email in request body
- Shows success message with recipient count

#### **Database Migration** (`migrations/0003_add_pm_boss_email.sql`):

```sql
ALTER TABLE projects ADD COLUMN pm_boss_email TEXT;
```

### 3. **File Attachment Process**

1. **Retrieve file metadata** from `uploaded_files` table
2. **Fetch file from R2** using `r2_key`
3. **Convert to base64** for email attachment
4. **Add to attachments array** with original filename
5. **Send via Resend API** with all attachments

### 4. **Email Format**

**Recipients**:
- `to`: ["marketing@renoirgroup.com", "pm.boss@renoirgroup.com"]

**Content**:
```
Subject: New Case Study Draft - [Client Name]

New Case Study Draft Submitted

Consultant: John Doe (john.doe@renoirgroup.com)
Client: Acme Manufacturing
Submitted: 2025-11-20 07:15:32
Attachments: 3 file(s)

---
[Draft content with markdown formatting converted to HTML]
```

**Attachments**:
- All uploaded files from Section 5
- Original filenames preserved
- Base64 encoded content

## Configuration

### **Environment Variables**

Required in production (Cloudflare Pages secrets):

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxx
MARKETING_EMAIL=marketing@renoirgroup.com
```

Set via:
```bash
npx wrangler pages secret put RESEND_API_KEY
npx wrangler pages secret put MARKETING_EMAIL
```

### **R2 Bucket**

Required for file attachments:
- **Bucket name**: `casestudy-uploads`
- **Binding**: `R2`
- Configured in `wrangler.jsonc`

## Testing

### **Local Testing** (with `.dev.vars`):

```bash
# .dev.vars file
RESEND_API_KEY=re_xxxxxxxxxxxxx
MARKETING_EMAIL=test@example.com

# Run local development
npm run dev:sandbox
```

### **Production Testing**:

1. **Complete a case study interview**
2. **Upload files in Section 5**:
   - Client Presentation Pitch
   - Final Analysis presentation
   - Signed Reference Letter
3. **Generate draft**
4. **Submit draft**:
   - Enter PM boss email: `boss@example.com`
   - Confirm submission
5. **Check emails**:
   - Marketing team receives email with attachments
   - PM's boss receives same email

## Error Handling

### **File Retrieval Errors**:
- Individual file errors are logged but don't block submission
- Email is sent with whatever files could be retrieved
- Error message includes attachment count

### **Email Sending Errors**:
- Resend API errors are caught and returned to user
- User sees specific error message
- Session remains in "draft_ready" state for retry

### **Validation Errors**:
- Invalid email format rejected immediately
- User prompted to correct
- No database changes until successful submission

## Future Enhancements

### **Possible Improvements**:

1. **Admin Configuration UI**:
   - Set default marketing email in admin panel
   - Store in database instead of environment variable

2. **File Size Limits**:
   - Check total attachment size before sending
   - Resend has 40MB limit per email
   - Show warning if approaching limit

3. **Email Templates**:
   - HTML template with Renoir branding
   - Better markdown to HTML conversion
   - Include project metadata table

4. **Delivery Tracking**:
   - Store Resend message ID
   - Track delivery status
   - Show in admin panel

5. **Retry Mechanism**:
   - Automatic retry on transient failures
   - Queue system for reliability
   - Admin can manually resend

## Deployment

### **1. Apply Migration to Production**:

```bash
npx wrangler d1 migrations apply casestudy-production --remote
```

### **2. Build and Deploy**:

```bash
npm run build
npx wrangler pages deploy dist --project-name renoir-casestudy-system
```

### **3. Verify**:

- Check R2 bucket is bound
- Verify environment variables set
- Test with a real submission

## Troubleshooting

### **Issue**: "Failed to submit draft"

**Check**:
1. Resend API key is valid
2. Marketing email is configured
3. R2 bucket is accessible
4. Files exist in R2

### **Issue**: "No attachments received"

**Check**:
1. Files were uploaded successfully
2. R2 binding is configured
3. `uploaded_files` table has records
4. R2 keys are valid

### **Issue**: "Email not received"

**Check**:
1. Check spam folders
2. Verify email addresses are correct
3. Check Resend dashboard for delivery status
4. Verify Resend API key has send permissions

## Support

For issues or questions:
1. Check application logs: `pm2 logs casestudy-app`
2. Check Cloudflare Pages logs in dashboard
3. Check Resend dashboard for email delivery status
4. Verify R2 bucket contents in Cloudflare dashboard
