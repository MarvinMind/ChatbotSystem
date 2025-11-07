# User Management System - Implementation Plan

## Overview

Implementing a 4-role user management system with admin functions to manage users and PM-to-OM assignments.

## 4 Roles

1. **PM (Project Manager)**
   - Can access only their own projects
   - Can create new case studies
   - Can edit and submit their own case studies

2. **Operations Manager (OM)**
   - Can see all projects from assigned PMs
   - Cannot edit projects, read-only view
   - Can see their team list (assigned PMs)

3. **Marketing Manager**
   - Can see all case studies from all PMs
   - Read-only view of all projects
   - No admin functions

4. **Admin**
   - Full access to everything
   - Can create/edit/delete users
   - Can change passwords
   - Can assign PMs to OMs
   - Can access user management panel

---

## Database Changes

### ✅ COMPLETED - Migration Created

**File**: `migrations/0003_user_management_system.sql`

**Changes**:
1. Created `pm_assignments` table for PM-to-OM mapping
2. Added `last_password_change` column to `users` table
3. Added indexes for performance

**Apply Migration**:
```bash
# Local
npx wrangler d1 migrations apply casestudy-production --local

# Production
npx wrangler d1 migrations apply casestudy-production --remote
```

---

## Backend API Changes

### ✅ COMPLETED - API Endpoints Added

**File**: `src/index.tsx`

**New Endpoints**:

1. **User Management**:
   - `GET /api/admin/users` - List all users
   - `POST /api/admin/users/create` - Create new user
   - `POST /api/admin/users/change-password` - Change user password
   - `DELETE /api/admin/users/:userId` - Delete user

2. **PM-OM Assignment**:
   - `GET /api/admin/pms` - Get all PMs (for dropdown)
   - `GET /api/admin/oms` - Get all OMs (for dropdown)
   - `POST /api/admin/assign-pm` - Assign PM to OM
   - `DELETE /api/admin/assign-pm/:pmUserId/:omUserId` - Remove assignment
   - `GET /api/admin/om-assignments/:omUserId` - Get OM's assigned PMs

3. **OM Dashboard**:
   - `GET /api/projects/om/:omUserId` - Get projects from assigned PMs

---

## Frontend Changes

### Status: IN PROGRESS

**File**: `public/static/app.js`

#### Changes Needed:

1. **✅ COMPLETED**: Update initialization to route by role
   - Modified DOMContentLoaded to handle 4 roles
   - Routes to correct dashboard based on role

2. **⏳ TODO**: Add showOMDashboard() function
   - Shows OM's assigned PMs
   - Lists all projects from those PMs
   - Stats overview

3. **⏳ TODO**: Add showMarketingDashboard() function
   - Same as current admin dashboard
   - No admin panel link

4. **⏳ TODO**: Update showAdminDashboard()
   - Add "User Management" button
   - Routes to admin panel

5. **⏳ TODO**: Add showAdminPanel() function
   - User list with actions (edit, delete, change password)
   - Create new user form
   - PM-to-OM assignment interface
   - Role-based UI

6. **⏳ TODO**: Add admin helper functions:
   - `createUser(email, name, password, role)`
   - `changeUserPassword(userId, newPassword)`
   - `deleteUser(userId)`
   - `assignPMToOM(pmId, omId)`
   - `removeOMAssignment(pmId, omId)`

---

## Implementation Steps

### Step 1: Apply Database Migration ✅

```bash
cd /home/user/webapp
npx wrangler d1 migrations apply casestudy-production --local
```

### Step 2: Insert New Dashboard Functions

**Location**: Insert into `public/static/app.js` after line 685 (before showNewProjectModal)

**Code**: See `NEW_DASHBOARDS_CODE.js` for:
- `showOMDashboard()`
- `showMarketingDashboard()`

###  Step 3: Create Admin Panel UI

Add complete admin panel with:
- User table
- Create user form
- Password change modal
- Delete confirmation
- PM-to-OM assignment interface

### Step 4: Test All Roles

1. Create test users:
   - PM user
   - OM user
   - Marketing Manager user
   - Admin user

2. Test workflows:
   - PM creates project
   - OM sees PM's project
   - Marketing sees all projects
   - Admin manages users

### Step 5: Deploy to Production

```bash
npm run build
npx wrangler pages deploy dist --project-name renoir-casestudy-system
npx wrangler d1 migrations apply casestudy-production --remote
```

---

## Code Snippets

### Create Test Users (SQL)

```sql
-- Create an Operations Manager
INSERT INTO users (email, name, password_hash, role) 
VALUES ('om@example.com', 'Operations Manager', 
'5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', -- password: password123
'operations_manager');

-- Create a Marketing Manager
INSERT INTO users (email, name, password_hash, role) 
VALUES ('marketing@example.com', 'Marketing Manager', 
'5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', -- password: password123
'marketing_manager');

-- Create a test PM
INSERT INTO users (email, name, password_hash, role) 
VALUES ('pm@example.com', 'Test PM', 
'5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', -- password: password123
'pm');

-- Assign PM to OM
INSERT INTO pm_assignments (pm_user_id, om_user_id)
VALUES (
  (SELECT id FROM users WHERE email = 'pm@example.com'),
  (SELECT id FROM users WHERE email = 'om@example.com')
);
```

### Frontend Dashboard Routing

```javascript
// Already implemented in app.js
switch(state.user.role) {
  case 'admin':
    showAdminDashboard();
    break;
  case 'marketing_manager':
    showMarketingDashboard();
    break;
  case 'operations_manager':
    showOMDashboard();
    break;
  case 'pm':
  default:
    showPMDashboard();
    break;
}
```

---

## Admin Panel UI Design

### User Management Table

```
┌─────────────────────────────────────────────────────────────┐
│ USER MANAGEMENT                          [+ Create New User] │
├─────────────────────────────────────────────────────────────┤
│ Name          │ Email          │ Role     │ Actions          │
├───────────────┼────────────────┼──────────┼──────────────────┤
│ John Smith    │ john@...       │ PM       │ [Password] [Del] │
│ Jane Doe      │ jane@...       │ OM       │ [Password] [Del] │
│ Mike Johnson  │ mike@...       │ Marketing│ [Password] [Del] │
│ Admin User    │ admin@...      │ Admin    │ [Password] [Del] │
└─────────────────────────────────────────────────────────────┘
```

### PM-OM Assignment Interface

```
┌─────────────────────────────────────────────────────────────┐
│ PM-TO-OM ASSIGNMENTS                                         │
├─────────────────────────────────────────────────────────────┤
│ Operations Manager: [Dropdown: Select OM] [View Assignments]│
│                                                              │
│ Assigned PMs:                                                │
│  • John Smith (john@...) [Remove]                            │
│  • Sarah Wilson (sarah@...) [Remove]                         │
│                                                              │
│ [+ Assign New PM]                                            │
│   PM: [Dropdown: Select PM] [Assign]                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Testing Checklist

### Database
- [ ] Migration applied to local
- [ ] Migration applied to production
- [ ] `pm_assignments` table created
- [ ] Test users created

### Backend API
- [ ] `/api/admin/users` returns all users
- [ ] `/api/admin/users/create` creates user
- [ ] `/api/admin/users/change-password` changes password
- [ ] `/api/admin/users/:userId` deletes user
- [ ] `/api/admin/assign-pm` creates assignment
- [ ] `/api/projects/om/:omUserId` returns filtered projects

### Frontend - PM Role
- [ ] PM can see only their own projects
- [ ] PM can create new projects
- [ ] PM can complete interviews
- [ ] PM cannot see other users' projects

### Frontend - OM Role
- [ ] OM can see their assigned PMs list
- [ ] OM can see all projects from assigned PMs
- [ ] OM cannot create or edit projects
- [ ] OM cannot see projects from non-assigned PMs

### Frontend - Marketing Manager Role
- [ ] Marketing can see all projects
- [ ] Marketing cannot see admin functions
- [ ] Marketing cannot edit projects
- [ ] Marketing cannot manage users

### Frontend - Admin Role
- [ ] Admin can see all projects
- [ ] Admin can access User Management panel
- [ ] Admin can create new users
- [ ] Admin can change passwords
- [ ] Admin can delete users
- [ ] Admin can assign PMs to OMs
- [ ] Admin can remove assignments

---

## Current Status

### ✅ Completed
1. Database migration created
2. Backend API endpoints implemented
3. Type definitions updated
4. Frontend routing updated
5. Dashboard stub functions created

### ⏳ In Progress
1. Complete dashboard implementations
2. Admin panel UI
3. Testing with all 4 roles

### 🔜 Next Steps
1. Insert new dashboard functions into app.js
2. Create admin panel UI
3. Test all roles
4. Deploy to production

---

## Notes

- Default admin password should be changed after first login
- PM assignments are many-to-one (one PM can only have one OM, but one OM can have many PMs)
- Marketing Manager role is view-only for all projects
- Operations Manager role is view-only for assigned PMs' projects
- Only Admin role can manage users and assignments

---

## Files Modified

1. ✅ `migrations/0003_user_management_system.sql` - New
2. ✅ `src/types.ts` - Updated with User and PMAssignment interfaces
3. ✅ `src/index.tsx` - Added admin API endpoints
4. ✅ `public/static/app.js` - Updated routing
5. ⏳ `public/static/app.js` - Need to add dashboard functions
6. ⏳ `public/static/app.js` - Need to add admin panel

---

## Deployment Commands

```bash
# Build
cd /home/user/webapp
npm run build

# Apply migration locally
npx wrangler d1 migrations apply casestudy-production --local

# Test locally
pm2 restart casestudy-app

# Deploy to production
npx wrangler pages deploy dist --project-name renoir-casestudy-system

# Apply migration to production
npx wrangler d1 migrations apply casestudy-production --remote
```
