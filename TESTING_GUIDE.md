# User Management System - Testing Guide

## 🎯 Testing URL
**Development Server**: https://3000-is3x1akuhowq2gjdmerbl-0e616f0a.sandbox.novita.ai

## 🔐 Test User Credentials

All test users have the same password: **`password123`**

### Test Accounts by Role:

1. **Administrator** (Full Access)
   - Email: `keith.symondson@renoirgroup.com`
   - Password: `password123`
   - Access: Everything - admin panel, user management, all projects

2. **Operations Manager** (Team Oversight)
   - Email: `om.manager@renoirgroup.com`
   - Password: `password123`
   - Access: Projects from assigned PMs only

3. **Marketing Manager** (All Projects Read-Only)
   - Email: `marketing.manager@renoirgroup.com`
   - Password: `password123`
   - Access: View all projects, no admin functions

4. **Project Managers** (Own Projects Only)
   - Email: `test.user@example.com` - Password: `password123`
   - Email: `project1@pmrego.com` - Password: `password123`
   - Email: `pm2@renoirgroup.com` - Password: `password123`
   - Email: `pm3@renoirgroup.com` - Password: `password123`
   - Access: Create and manage own projects only

---

## 🧪 Test Scenarios

### Test 1: Admin User Management
1. Login as **Keith (Admin)**
2. Click **"User Management"** button on dashboard
3. **Test Create User:**
   - Fill in email, name, password (min 6 chars), select role
   - Click "Create User"
   - Verify success message and user appears in table
4. **Test Change Password:**
   - Click "Password" button for any user
   - Enter new password (min 6 chars)
   - Click "Update Password"
   - Verify success message
5. **Test Delete User:**
   - Click "Delete" button for any user (except yourself)
   - Confirm deletion
   - Verify user is removed from table

### Test 2: PM to OM Assignment
1. Login as **Keith (Admin)**
2. Go to **User Management**
3. **Test Assign PM:**
   - Select a PM from dropdown (e.g., "Jane PM")
   - Select an OM from dropdown (e.g., "Sarah Operations")
   - Click "Assign PM"
   - Verify assignment appears in "Current PM Assignments" table
4. **Test Remove Assignment:**
   - Click "Remove" on an assignment
   - Verify assignment is removed

### Test 3: Operations Manager View
1. **First, assign PMs to OM** (as Admin):
   - Login as Keith (Admin)
   - Assign "Jane PM" and "Bob PM" to "Sarah Operations"
2. **Then login as OM:**
   - Logout and login as `om.manager@renoirgroup.com`
   - Verify you see "Operations Manager Dashboard"
   - Verify "Your Team" section shows assigned PMs
   - Verify project list shows ONLY projects from assigned PMs
   - Verify you can view but not edit projects

### Test 4: Marketing Manager View
1. Login as **Mike Marketing** (`marketing.manager@renoirgroup.com`)
2. Verify you see "Marketing Manager Dashboard"
3. Verify you see ALL projects from ALL PMs
4. Verify you can view projects
5. Verify NO admin functions or user management access

### Test 5: PM Project Management
1. Login as **any PM** (e.g., `pm2@renoirgroup.com`)
2. Verify you see "Project Manager Dashboard"
3. Create a new project
4. Work through interview questions
5. Verify you can ONLY see your own projects
6. Verify no admin or user management access

### Test 6: Auto-Research Feature (Q2)
1. Login as any PM
2. Create new project or continue existing one
3. **In Section 1:**
   - Complete Q1 (Client Legal Name) with a real company name (e.g., "Apple Inc")
   - Click "Next"
   - **Watch Q2 (Client Context)**: Should see blue "Researching..." message
   - After 2-3 seconds, Q2 textarea should auto-populate with AI-generated company info
   - Verify disclaimer text appears
4. Verify you can edit the auto-generated text before saving

### Test 7: AI Validation (Q5)
1. Login as any PM
2. Go to Section 1, Question 5 (Team Structure)
3. **Test Invalid Input:**
   - Enter nonsense like "1 sausage, 2 carrots and a cabbage"
   - Click "Complete"
   - Verify AI rejects it with error message
4. **Test Valid Input:**
   - Enter real team info like "1 PM, 2 Senior Consultants, 3 Client Team Members"
   - Click "Complete"
   - Verify it passes validation

### Test 8: Cross-Role Access Control
1. **PM Cannot See Other PM's Projects:**
   - Login as Jane PM, note her projects
   - Logout, login as Bob PM
   - Verify Bob cannot see Jane's projects
2. **OM Sees Only Assigned PM Projects:**
   - Login as Sarah Operations (OM)
   - Verify she ONLY sees projects from Jane and Bob (if assigned)
   - Verify she cannot see projects from unassigned PMs
3. **Marketing Sees All Projects:**
   - Login as Mike Marketing
   - Verify he sees ALL projects from ALL PMs
4. **Admin Sees Everything:**
   - Login as Keith (Admin)
   - Verify admin dashboard shows all projects
   - Verify User Management button is visible
   - Verify full admin panel access

---

## ✅ Expected Results

### Admin Panel Features:
- ✅ Create users with any role
- ✅ Change any user's password
- ✅ Delete any user (except self)
- ✅ Assign PMs to OMs
- ✅ Remove PM-OM assignments
- ✅ View all users in table with role badges
- ✅ View current PM-OM assignments table

### Dashboard Access by Role:
| Feature | PM | OM | Marketing | Admin |
|---------|----|----|-----------|-------|
| Own projects | ✅ | ❌ | ❌ | ✅ |
| Team's projects | ❌ | ✅ | ❌ | ✅ |
| All projects | ❌ | ❌ | ✅ | ✅ |
| Create projects | ✅ | ❌ | ❌ | ✅* |
| User Management | ❌ | ❌ | ❌ | ✅ |
| PM-OM Assignment | ❌ | ❌ | ❌ | ✅ |

*Admin can create projects but this is not the primary use case

### Auto-Research (Q2):
- ✅ Triggers automatically after Q1 completion
- ✅ Shows "Researching..." loading message
- ✅ Populates Q2 with AI-generated company info
- ✅ Shows disclaimer about AI-generated content
- ✅ Allows manual editing before saving
- ✅ Uses GPT-4o-mini (~$0.005 per research)

### AI Validation (Q5):
- ✅ Rejects nonsense answers
- ✅ Rejects jokes or obviously fake input
- ✅ Accepts real team structure descriptions
- ✅ Provides clear error messages for invalid input

---

## 🐛 Known Issues / Notes

1. **Password Security**: Currently using SHA-256 hashing. Future upgrade to bcrypt recommended.
2. **Local Database Only**: This is testing against local D1 SQLite. Production deployment will require:
   - Running migration on production D1
   - Recreating test users on production (or importing existing users)
3. **Auto-Research**: Requires valid OpenAI API key in environment variables
4. **First Login**: Users created via SQL won't have `last_login` set until their first login

---

## 🚀 Next Steps After Testing

1. **If all tests pass:**
   - Deploy to production with `npm run deploy:prod`
   - Apply migration to production D1
   - Test on production URL

2. **If issues found:**
   - Document issues clearly
   - Fix in development
   - Re-test before production deployment

---

## 📝 Database State

Current users in local database:
```
ID | Email                              | Name              | Role
---|------------------------------------|-------------------|-------------------
1  | keith.symondson@renoirgroup.com    | Keith Symondson   | admin
2  | test.user@example.com              | Test User         | pm
3  | project1@pmrego.com                | John Smith        | pm
4  | om.manager@renoirgroup.com         | Sarah Operations  | operations_manager
5  | marketing.manager@renoirgroup.com  | Mike Marketing    | marketing_manager
6  | pm2@renoirgroup.com                | Jane PM           | pm
7  | pm3@renoirgroup.com                | Bob PM            | pm
```

All test users password: **`password123`**
