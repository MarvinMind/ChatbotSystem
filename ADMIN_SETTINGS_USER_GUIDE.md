# Admin Settings - User Guide

## Quick Start

**Purpose**: Change the email address where case study drafts are sent.

**Access**: Only available to Administrator users.

---

## Step-by-Step Instructions

### Step 1: Log In as Administrator
1. Navigate to the application
2. Log in with your admin credentials
3. You should see the "Administrator Dashboard"

### Step 2: Access Settings
1. Look at the top-right area of the dashboard header
2. You'll see three buttons:
   - 🟣 **User Management** (Purple button)
   - 🔵 **Settings** (Blue button with gear icon) ← Click this one
   - 🔴 **Logout** (Red text)
3. Click the blue **Settings** button

### Step 3: View Current Settings
You'll now see the **System Settings** page with:

#### Email Configuration Section
- Current marketing email address (pre-filled)
- Description: "This email address will receive all case study drafts and uploaded files when PMs submit their projects."
- Input field showing current value (e.g., `marketing@renoirgroup.com`)

#### System Information Section
- Platform: Cloudflare Pages
- Database: Cloudflare D1
- Storage: Cloudflare R2
- Email Service: Resend API

### Step 4: Change Marketing Email
1. Click in the "Marketing Team Email Address" input field
2. Delete the current email address
3. Type the new email address (e.g., `newteam@renoirgroup.com`)
4. Ensure the email is valid (must contain @ and domain)

### Step 5: Save Changes
1. Click the blue **Save Settings** button
2. Wait for confirmation message
3. You'll see: 
   - ✅ Green success box
   - Message: "Settings saved successfully! Marketing email updated to: [new-email]"
4. The success message will automatically disappear after 5 seconds

### Step 6: Return to Dashboard
1. Click the **Back to Dashboard** button (gray, top-right)
2. You're back to the Administrator Dashboard
3. All future draft submissions will use the new email address

---

## What Happens After Changing the Email?

### Immediate Effect
- The new email address is saved to the database
- All future case study submissions will be sent to the new address
- The change is permanent until updated again

### Who Receives Emails?
When a PM submits a case study draft:
1. **Marketing Team Email** (from settings) - Always receives email + attachments
2. **PM's Manager Email** (entered at submission time) - Optional, receives email + attachments if provided

### Example Scenario
**Before**: Marketing email is `marketing@renoirgroup.com`
- PM submits draft → Email goes to `marketing@renoirgroup.com`

**After Changing**: Marketing email is `team@renoirgroup.com`
- PM submits draft → Email goes to `team@renoirgroup.com`

---

## Troubleshooting

### Problem: "Unauthorized. Admin access required" Error
**Cause**: You're not logged in as an administrator.

**Solution**: 
- Log out
- Log in with an admin account
- Only users with "Administrator" role can change settings

### Problem: "Please enter a valid email address" Error
**Cause**: Email format is incorrect.

**Solution**: 
- Ensure email has @ symbol
- Ensure email has domain (e.g., `.com`, `.co.uk`)
- Example valid format: `name@company.com`
- Example invalid format: `name@company` (missing extension)

### Problem: Can't Find Settings Button
**Cause**: Not logged in as administrator.

**Solution**: 
- Settings button only appears on Administrator Dashboard
- If you see "Operations Manager Dashboard" or "Marketing Manager Dashboard", you're not an admin
- Contact system administrator to grant admin access

### Problem: Settings Won't Save
**Cause**: Network error or database issue.

**Solution**: 
1. Check your internet connection
2. Refresh the page and try again
3. Check browser console for errors (F12 → Console tab)
4. Contact technical support if problem persists

---

## Security & Permissions

### Who Can Change Settings?
- ✅ **Administrators** - Full access to change settings
- ❌ **Operations Managers** - Cannot access settings
- ❌ **Marketing Managers** - Cannot access settings
- ❌ **Project Managers** - Cannot access settings

### Audit Trail
Every settings change is tracked:
- Who made the change (User ID)
- When the change was made (Timestamp)
- What the new value is (Email address)

To view audit history, administrators can query the database settings table.

---

## Best Practices

### Email Address Guidelines
1. **Use a Team Inbox**: 
   - ✅ Good: `casestudies@renoirgroup.com`
   - ❌ Poor: `john.smith@renoirgroup.com` (single person)

2. **Keep It Professional**:
   - ✅ Good: `marketing@renoirgroup.com`
   - ❌ Poor: `temp-email@gmail.com`

3. **Avoid Personal Emails**:
   - Use company domain emails
   - Ensures business continuity if person leaves

### When to Change the Email
- Marketing team restructure
- New email distribution list created
- Moving to shared team inbox
- Consolidating multiple inboxes

### What NOT to Do
- ❌ Don't change email without notifying the team
- ❌ Don't use external email services (Gmail, Hotmail) for business
- ❌ Don't test with fake email addresses in production

---

## FAQ

### Q: Will changing the email affect old submissions?
**A**: No. Old submissions already went to the previous email address. Only new submissions use the updated email.

### Q: Can I add multiple email addresses?
**A**: Not currently. You can only set one marketing team email. If you need multiple recipients, set up an email distribution list at your email provider.

### Q: How quickly does the change take effect?
**A**: Immediately. As soon as you click "Save Settings", the new email is active.

### Q: Can I revert to the old email address?
**A**: Yes. Just go back to Settings and enter the old email address again.

### Q: Will PMs see the marketing email address?
**A**: No. PMs don't see where drafts are sent. They only enter their manager's email (optional).

### Q: What if I enter the wrong email?
**A**: Simply go back to Settings and correct it. Update as many times as needed.

---

## Visual Guide

### Admin Dashboard with Settings Button
```
┌─────────────────────────────────────────────────────────┐
│ 🛡️ Administrator Dashboard                              │
│ All Case Studies Overview                               │
│                                                          │
│  [🟣 User Management]  [🔵 Settings]  [🔴 Logout]      │
└─────────────────────────────────────────────────────────┘
```

### Settings Page Layout
```
┌─────────────────────────────────────────────────────────┐
│ ⚙️ System Settings                                       │
│ Configure application settings                           │
│                                                          │
│  [◀ Back to Dashboard]  [🔴 Logout]                     │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ 📧 Email Configuration                                   │
│                                                          │
│ Marketing Team Email Address *                           │
│ This email address will receive all case study drafts... │
│                                                          │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ marketing@renoirgroup.com                           │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                          │
│ [💾 Save Settings]  [Cancel]                            │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ ℹ️ System Information                                    │
│                                                          │
│ Platform: Cloudflare Pages                              │
│ Database: Cloudflare D1                                 │
│ Storage: Cloudflare R2                                  │
│ Email Service: Resend API                               │
└─────────────────────────────────────────────────────────┘
```

### Success Message
```
┌─────────────────────────────────────────────────────────┐
│ ✅ Settings saved successfully!                          │
│ Marketing email updated to: newteam@renoirgroup.com     │
└─────────────────────────────────────────────────────────┘
```

---

## Related Documentation

- [Admin Settings Feature Implementation](ADMIN_SETTINGS_FEATURE.md) - Technical details
- [Email with Attachments Feature](EMAIL_WITH_ATTACHMENTS.md) - How email submissions work
- [User Management Guide](../README.md) - Managing users and roles

---

## Support

If you need help:
1. Check this guide first
2. Try the Troubleshooting section
3. Contact your system administrator
4. Email technical support

**Version**: 1.0  
**Last Updated**: November 20, 2025
