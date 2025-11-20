# Case Study Interview System

An intelligent, AI-powered system to help consultants create comprehensive case studies through structured interviews with automated quality validation.

## Project Overview

- **Name**: Case Study Interview System
- **Goal**: Streamline the case study creation process by guiding consultants through a structured 5-section interview with AI-powered validation to ensure quality and completeness
- **Features**:
  - **Multi-user authentication system** with PM, Operations Manager, Marketing Manager, and Admin roles
  - **PM Dashboard**: Create and manage multiple case study projects
  - **Operations Manager Dashboard**: View and monitor team's case studies
  - **Marketing Manager Dashboard**: View all submitted case studies
  - **Admin Dashboard**: System-wide view with user management and configuration
  - Interactive chatbot-style interview interface
  - 5 focused sections (21 questions total) covering all aspects of case study development
  - Dynamic MAT (Management Action Team) questions based on user input
  - AI-powered answer validation using OpenAI GPT-4
  - Rule-based validation (length, numbers, percentages, financial data)
  - **File upload capability** for supporting documents (stored in Cloudflare R2)
  - Session persistence with ability to save, edit, and resume
  - Save & Exit functionality to return to dashboard
  - Automatic draft case study generation
  - Draft editing and review functionality
  - **Email submission with file attachments** to marketing team and PM's manager via Resend

## URLs

- **Production**: https://renoir-casestudy-system.pages.dev/
- **Development**: https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai
- **Latest Deployment**: https://d0af9a92.renoir-casestudy-system.pages.dev (2025-11-17 - Draft Quality Fix)
- **GitHub**: https://github.com/RenoirGroup/ChatbotSystem

## Data Architecture

### Data Models

**Users Table**:
- Tracks PM and Admin users
- Fields: id, email, name, password_hash, role, created_at, last_login

**Projects Table**:
- Tracks case study projects
- Fields: id, user_id, session_id, project_name, client_name, status, progress_percentage, current_section, pm_boss_email, created_at, updated_at, submitted_at

**Sessions Table**:
- Tracks interview sessions (linked to projects)
- Fields: id, consultant_name, consultant_email, client_name, current_phase, status, user_id, timestamps

**Responses Table**:
- Stores interview answers
- Fields: id, session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, timestamps

**Uploaded Files Table**:
- Tracks file uploads
- Fields: id, session_id, phase, file_name, file_type, file_size, r2_key, uploaded_at

**Drafts Table**:
- Stores case study drafts
- Fields: id, session_id, draft_content, version, created_at

**Settings Table**:
- Stores application configuration
- Fields: id, key, value, description, updated_at, updated_by

### Storage Services

- **Cloudflare D1**: SQLite database for all structured data (sessions, responses, files metadata, drafts)
- **Cloudflare R2**: Object storage for uploaded files (documents, images, Excel, PowerPoint)
- **OpenAI API**: GPT-4o-mini for answer validation, GPT-4o for draft generation
- **Resend API**: Email delivery service for draft submissions

### Data Flow

1. PM/Admin logs in → Authenticates against `users` table
2. PM creates new project → Creates entries in `projects` and `sessions` tables
3. Consultant answers questions → Saves to `responses` table → Validates with AI
4. System updates progress → Updates `projects` table with progress percentage and current section
5. Consultant uploads files → Stores in R2 → Saves metadata to `uploaded_files` table
6. Consultant completes interview → Generates draft using OpenAI → Saves to `drafts` table
7. Consultant edits draft → Creates new version in `drafts` table
8. Consultant submits → Sends email via Resend → Updates project status to 'submitted'
9. Admin views all projects → Queries all projects with PM information
10. PM views their projects → Queries projects filtered by user_id

## The 5 Interview Sections (21 Questions)

### Section 1: Client & Contact Foundation (5 questions)
- Q1: Client legal name
- Q1.2: **Country dropdown** (195 countries, searchable)
- Q1.3: **Industry & Sector cascading dropdown** (15 industries → dynamic sectors)
- Q2: Client background (auto-populated from web research)
- Q3: Project owner contact information
- Q4: Client decision maker
- Q5: Additional team members

### Section 2: The "Why" - Problem & Opportunity (4 questions)
- Specific business problem to solve
- Baseline metrics before intervention
- ROI potential and why acting now was critical
- Client's tried solutions and why they failed

### Section 3: The "How" - Methodology & Tools (6 questions)
- Project structure and duration
- Number of MATs/workstreams (dynamic)
- MAT structure and cadence
- **Dynamic MAT questions** (2-10 MATs based on user input)
  - Each MAT: Problem → Solution/Tool → Result
- Renoir methodology applied (cadence, coaching, governance)
- Daily consultant activities

### Section 4: The "What" - Results & Impact (3 questions)
- Q1: **Headline Numbers** - Requires BOTH percentage AND dollar amounts (e.g., "15% cost reduction (US$3M annual savings)")
- Q2: Reference letter approval status with template placeholder
- Q3: Client quotes after receiving reference letter

### Section 5: The Wrap-up (4 upload questions)
- Q1: Upload Client Presentation Pitch (before commitment) - **Required (warning only)**
- Q2: Upload Final Analysis presentation - **Required (warning only)**
- Q3: Upload Signed Reference Letter - **Required (warning only)**
- Q4: Upload other relevant documents - Optional

## AI Validation System

### Rule-Based Validation
- **Minimum Length**: Ensures answers are sufficiently detailed
- **Numbers Required**: Validates presence of quantitative data
- **Percentages Required**: Checks for percentage-based metrics
- **Financial Data Required**: Verifies financial impact data

### AI-Powered Validation (OpenAI)
- Uses GPT-4o-mini for fast, cost-effective validation
- Custom validation prompts for each question
- Provides specific feedback and suggestions
- Pushes back on vague or incomplete answers

### Example Validation Flow
1. User submits answer
2. System checks rule-based criteria first
3. If passed, sends to OpenAI for semantic validation
4. AI evaluates specificity and completeness
5. Returns validation result with feedback
6. If valid, marks question as complete
7. If invalid, provides suggestions for improvement

## User Guide

### For Project Managers (PMs)

#### First Time Login
1. **Register**: Click "Register as Project Manager" on login screen
2. **Enter Details**: Provide your email, name, and create a password
3. **Login**: Use your credentials to access PM Dashboard

#### Creating a New Case Study Project
1. **Click "New Case Study Project"** on PM Dashboard
2. **Enter Project Details**:
   - Project Name (e.g., "Shell UK Digital Transformation")
   - Consultant Name (who will be interviewed)
   - Consultant Email
3. **Start Interview**: System creates project and opens interview interface

#### Managing Projects
- **View All Projects**: PM Dashboard shows all your projects
- **Track Progress**: Each project shows completion percentage
- **Resume Projects**: Click "Resume" to continue working on a project
- **Monitor Status**: Projects show status (In Progress, Draft Ready, Submitted)

### For Consultants (Interview Process)

#### Completing the Interview

1. **Navigate Sections**: Use section badges at top to jump between sections
2. **Answer Questions**: 
   - Type answers in text boxes or textareas
   - For file questions, click "Choose Files" to upload documents
3. **Save Progress**: Click "Save Answer" to save without validation
4. **Validate Answers**: Click "Validate & Continue" to check answer quality
5. **Improve Answers**: If validation fails, follow the AI suggestions
6. **Dynamic MATs**: In Section 3, specify number of MATs (2-10) and answer questions for each
7. **Save & Exit**: Green button returns to PM Dashboard - progress is saved
8. **Exit Without Saving**: Red button exits without saving current answer

### Generating the Draft

1. **Complete All Sections**: Answer all required questions across all 5 sections
2. **Validate Required Answers**: Ensure all questions marked as requiring AI validation are completed
3. **Generate Draft**: Click "Generate Draft Case Study" button
4. **Wait for AI**: System generates draft using GPT-4o (takes 1-2 minutes)
5. **Review Draft**: AI-generated case study appears in editor

**Important Notes**:
- The AI will **only use information you provided** - no fabrication
- Quotes will be **copied verbatim** or marked as "[Client testimonial to be obtained]"
- Numbers and metrics will be **copied exactly** as stated
- Bullet points and numbered lists are **preserved and accepted**
- Missing information will be marked as "[Information to be provided]"

### Editing and Submitting

1. **Edit Draft**: Modify the generated text as needed
2. **Save Changes**: Click "Save Changes" to update draft
3. **Submit**: Click "Submit to Marketing Team" to send via email
   - System prompts for PM's manager/boss email (optional)
   - Email validation occurs automatically
   - Confirms recipients before sending
4. **Email Delivery**:
   - **Marketing team** ALWAYS receives copy
   - **PM's manager/boss** receives copy (if email provided)
   - **All uploaded files** automatically attached (PDFs, PPTs, etc.)
   - Draft content included in email body
5. **Confirmation**: Success message shows recipient count and attachment count

### For Marketing Managers (Admin)

#### Admin Dashboard Access
1. **Login**: Use admin credentials (admin@renoirgroup.com)
2. **View Overview**: Dashboard shows statistics:
   - Total Projects
   - In Progress count
   - Draft Ready count
   - Submitted count
3. **Review All Projects**: Table shows all case studies from all PMs
4. **Filter and Sort**: View by PM, client, status, or progress
5. **Project Details**: Click "View" to see project details

#### Admin Settings Management
1. **Access Settings**: Click blue "Settings" button in admin dashboard header
2. **Configure Marketing Email**: 
   - View current marketing team email address
   - Update email address where case study drafts are sent
   - Changes take effect immediately for all future submissions
3. **View System Information**: Review platform and service details
4. **Save Changes**: System validates email format and saves to database

**Note**: See [Admin Settings User Guide](ADMIN_SETTINGS_USER_GUIDE.md) for detailed instructions

### Tips for Success

- **Be Specific**: Include numbers, percentages, and concrete examples
- **Provide Context**: Don't just state facts - explain the situation
- **Use Real Data**: Reference actual metrics and outcomes
- **Include Quotes**: Add direct client testimonials when available
- **Upload Documents**: Support your answers with relevant files
- **Save Frequently**: Your progress is saved, but save important answers
- **Iterate on Feedback**: Use AI suggestions to improve answer quality

## Setup and Deployment

### Local Development

1. **Clone Repository**:
   ```bash
   git clone <repository-url>
   cd webapp
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Edit `.dev.vars` file:
   ```
   OPENAI_API_KEY=your-openai-api-key
   RESEND_API_KEY=your-resend-api-key
   MARKETING_EMAIL=marketing@yourcompany.com
   ```

4. **Initialize Database**:
   ```bash
   npm run db:migrate:local
   # This will create tables including default admin account
   # Default admin: keith.symondson@renoirgroup.com / admin123
   ```

5. **Build Project**:
   ```bash
   npm run build
   ```

6. **Start Development Server**:
   ```bash
   npm run dev:sandbox
   # or with PM2:
   pm2 start ecosystem.config.cjs
   ```

7. **Access Application**:
   ```
   http://localhost:3000
   ```

### Production Deployment to Cloudflare Pages

1. **Setup Cloudflare Authentication**:
   - Set `CLOUDFLARE_API_TOKEN` environment variable
   - Or run `npx wrangler login`

2. **Create Production Resources**:
   ```bash
   # Create D1 database
   npx wrangler d1 create casestudy-production
   # Copy database_id to wrangler.jsonc
   
   # Create R2 bucket
   npx wrangler r2 bucket create casestudy-uploads
   ```

3. **Apply Database Migrations**:
   ```bash
   npm run db:migrate:prod
   # IMPORTANT: Change default admin password after first login
   # Default admin: keith.symondson@renoirgroup.com / admin123
   ```

4. **Set Production Secrets**:
   ```bash
   npx wrangler pages secret put OPENAI_API_KEY
   npx wrangler pages secret put RESEND_API_KEY
   npx wrangler pages secret put MARKETING_EMAIL
   ```

5. **Deploy**:
   ```bash
   npm run deploy:prod
   ```

### Environment Variables

**Required for Production**:
- `OPENAI_API_KEY`: OpenAI API key for AI validation and draft generation
- `RESEND_API_KEY`: Resend API key for email delivery
- `MARKETING_EMAIL`: Email address where drafts should be sent

## Tech Stack

- **Backend**: Hono Framework (Cloudflare Workers)
- **Frontend**: Vanilla JavaScript with Tailwind CSS
- **Database**: Cloudflare D1 (SQLite)
- **File Storage**: Cloudflare R2
- **AI/ML**: OpenAI GPT-4o-mini (validation), GPT-4o (draft generation)
- **Email**: Resend API
- **Icons**: Font Awesome
- **HTTP Client**: Axios
- **Process Manager**: PM2 (development)

## Project Structure

```
webapp/
├── src/
│   ├── index.tsx           # Main Hono application with API routes
│   ├── questions.ts        # 7-phase question configuration
│   └── types.ts            # TypeScript type definitions
├── public/
│   └── static/
│       └── app.js          # Frontend JavaScript application
├── migrations/
│   ├── 0001_initial_schema.sql  # Initial database schema
│   └── 0002_add_users_and_projects.sql  # Users and projects tables
├── .wrangler/              # Local development files (auto-generated)
├── .dev.vars               # Local environment variables (not in git)
├── ecosystem.config.cjs    # PM2 configuration
├── wrangler.jsonc          # Cloudflare configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login (PM or admin)
- `POST /api/auth/register` - Register new PM account

### Project Management
- `GET /api/projects/user/:userId` - Get all projects for a PM
- `GET /api/projects/all` - Get all projects (Admin only)
- `POST /api/projects/create` - Create new project
- `POST /api/projects/update-progress` - Update project progress

### Session Management
- `POST /api/session/create` - Create new interview session
- `GET /api/session/:sessionId` - Get session details
- `POST /api/session/update-phase` - Update current phase

### Response Management
- `GET /api/session/:sessionId/responses` - Get all responses
- `POST /api/response/save` - Save or update response
- `POST /api/response/validate` - Validate response with AI
- `POST /api/response/complete` - Mark response as complete

### File Management
- `POST /api/upload` - Upload file to R2
- `GET /api/session/:sessionId/files` - Get uploaded files

### Draft Management
- `POST /api/draft/generate` - Generate draft case study
- `GET /api/draft/:sessionId` - Get latest draft
- `POST /api/draft/update` - Update draft
- `POST /api/draft/submit` - Submit draft via email

### Configuration
- `GET /api/phases` - Get sections configuration
- `GET /api/countries` - Get full country list (195 countries)
- `GET /api/industries` - Get industry list (15 industries)
- `GET /api/sectors/:industry` - Get sectors for specific industry

### Settings Management (Admin only)
- `GET /api/settings/:key` - Get specific setting value
- `POST /api/settings/update` - Update setting (requires admin role)

## Features Completed

✅ **Multi-user authentication system** (PM and Admin roles)
✅ **PM Dashboard** with project creation and management
✅ **Admin Dashboard** for reviewing all submissions
✅ **Project tracking** with progress percentages and status
✅ Session creation and management
✅ **5-section structured interview** (21 questions)
✅ **Dynamic MAT questions** (2-10 MATs based on user input)
✅ **Country dropdown** with 195 countries (Q1.2)
✅ **Industry & Sector cascading dropdowns** with 15 industries (Q1.3)
✅ Question configuration with validation rules
✅ Rule-based validation (length, numbers, percentages, financial data)
✅ AI-powered validation using OpenAI
✅ File upload to Cloudflare R2
✅ **Warning-only file validation** - Recommended uploads show warnings but don't block submission
✅ Progress saving and session resumption
✅ **Save & Exit functionality** to return to dashboard
✅ Section navigation (forward, backward, jump)
✅ Draft generation using OpenAI GPT-4o
✅ **Anti-hallucination draft generation** - No fabrication, quotes copied verbatim
✅ Draft editing interface
✅ **Email submission with file attachments** via Resend
✅ **Multiple email recipients** - Marketing team + PM's manager/boss
✅ **Automatic file attachment** - All uploaded documents sent with draft
✅ **Admin settings panel** - Configure marketing email via web interface
✅ **Settings database table** - Centralized configuration storage
✅ Responsive UI with Tailwind CSS and Renoir branding
✅ Real-time feedback and suggestions

## Future Enhancements

- [ ] Password change functionality for users
- [ ] Email verification on registration
- [ ] Forgot password / reset password flow
- [ ] Export to PDF functionality
- [ ] Template customization for different case study formats
- [ ] Analytics dashboard for tracking completion rates
- [ ] Batch email notifications
- [ ] Version history comparison for drafts
- [ ] Collaborative editing features
- [ ] Integration with CMS systems
- [ ] Mobile app version
- [ ] Upgrade from SHA-256 to bcrypt for password hashing

## Recent Critical Fixes

### Draft Generation Anti-Hallucination Update (2025-11-03)

**Issue**: Draft generation was fabricating content and ignoring actual interview responses, including inventing quotes when real quotes were provided.

**Root Causes**:
1. Phase loop was iterating to 7 instead of 5 sections (missing data)
2. Temperature set to 0.7 (too creative, allowing fabrication)
3. Weak context building without explicit "use exactly as provided" instructions
4. Insufficient prompt guardrails to prevent hallucination

**Fixes Applied**:
1. ✅ Corrected phase loop from 7 to 5 sections
2. ✅ Reduced temperature from 0.7 to 0.3 (more deterministic)
3. ✅ Enhanced context with "USE THIS INFORMATION EXACTLY AS PROVIDED"
4. ✅ Added question IDs and validation feedback to context
5. ✅ Completely rewrote system prompt with ABSOLUTE RULES section
6. ✅ Added specific quote handling: copy verbatim or write placeholder
7. ✅ Explicit acceptance of bullet points and numbered lists
8. ✅ Clear missing data handling: "[Information to be provided]"

**Expected Results**:
- No fabricated quotes or details
- Metrics and numbers copied exactly
- Bullet points and lists preserved
- PM's terminology and phrasing respected
- All 5 sections properly included in draft

For detailed testing guide, see `TESTING_DRAFT_GENERATION.md`

## Recent Updates

### Marketing Feedback Implementation (2025-11-17)

**Changes Requested by Marketing Team**:

**Section 1 Updates:**
1. ✅ Added Q1.2: Country dropdown with full 195-country list (ISO 3166-1)
2. ✅ Added Q1.3: Industry & Sector cascading dropdown
   - 15 standard industries
   - Dynamic sector loading based on selected industry
   - Industries include: Manufacturing, Healthcare, Mining & Resources, Financial Services, etc.
3. ✅ Renumbered remaining questions to Q2-Q5

**Section 4 Updates:**
1. ✅ Q1: Updated to require BOTH percentage AND dollar amounts
   - Example format: "15% cost reduction (US$3M annual savings)"
2. ✅ Q2: Added reference letter template placeholder text

**Section 5 Updates:**
1. ✅ Split single upload question into 4 separate uploads:
   - Upload Client Presentation Pitch - Required (warning only)
   - Upload Final Analysis presentation - Required (warning only)  
   - Upload Signed Reference Letter - Required (warning only)
   - Upload other relevant documents - Optional
2. ✅ Implemented warning-only validation:
   - Shows yellow warning banner if recommended files missing
   - Allows submission with confirmation dialog
   - Doesn't block draft generation

**Technical Implementation:**
- Created `src/countryData.ts` with 195 countries
- Created `src/industryData.ts` with industry-sector mapping
- Added 3 new API endpoints: `/api/countries`, `/api/industries`, `/api/sectors/:industry`
- Added `handleIndustryChange()` function for cascading dropdown behavior
- Enhanced validation logic to support `warningOnly` flag for file uploads
- Updated question rendering to handle `select` and `cascading-select` types

**Testing Results:**
- ✅ All API endpoints responding correctly
- ✅ Country dropdown loads 195 countries
- ✅ Industry dropdown loads 15 industries
- ✅ Sector dropdown updates dynamically
- ✅ Warning-only file validation working as expected
- ✅ Deployed to production successfully

### Hotfix - Question Numbering and Industry Split (2025-11-17)

**Issues Fixed:**

1. **Question Numbering Corrected**:
   - Fixed broken numbering in Section 1 (was: 1, 1.2, 1.3, 2, 3, 4, 5)
   - Now correctly numbered: 1, 2, 3, 4, 5, 6, 7

2. **Industry/Sector Separation**:
   - Split "Mining & Resources" into two separate industries:
     - **"Oil & Gas and Petrochemicals"** with sectors:
       - Upstream (Exploration & Production)
       - Midstream (Transportation & Storage)
       - Downstream (Refining & Marketing)
       - Petrochemicals
       - LNG Operations
       - Offshore Operations
     - **"Mining"** with sectors:
       - Underground Coal
       - Opencast Coal
       - Gold
       - Nickel
       - Iron Ore
       - Copper
       - Precious Metals (Silver, Platinum)
       - Mineral Processing
       - Quarrying & Aggregates

3. **Q4 Auto-Research Fixed**:
   - Increased wait time from 1.2s to 1.5s for screen refresh
   - Added retry logic if Q4 (client_context) not found initially
   - Updated comments to reflect Q4 (not Q2) for auto-research trigger
   - Now correctly triggers after Q1 completion despite Q2 and Q3 additions

**Technical Changes:**
- Updated `src/questions.ts` with corrected question numbering
- Modified `src/industryData.ts` to split industries
- Enhanced `public/static/app.js` with `performClientResearch()` helper and retry logic

### Final Fix - Question Numbering (2025-11-17)

**Issue**: Questions showing double numbering (e.g., "1. 1. Question", "2. 2. Question")

**Root Cause**: 
- Frontend automatically adds `${index + 1}.` before each question text
- Question texts in `questions.ts` also had manual numbering ("1. ", "2. ", etc.)
- This caused double numbering to display

**Solution**:
- Removed all manual numbering from question texts in `src/questions.ts`
- Frontend now handles all numbering automatically
- Fixed Section 4 question order (was incorrectly ordered 1→3→2, now 1→2→3)

**Result**: All sections now display correct sequential numbering: 1, 2, 3, 4, 5...

### Admin Panel Fix - Missing showSuccess Function (2025-11-17)

**Issue**: When creating users or assigning PMs to OMs, the operation succeeded but showed error message "Failed to assign PM. Please try again." User had to refresh browser to see the successful result.

**Root Cause**: 
- Frontend code called `showSuccess()` function after successful operations
- This function was never defined in `app.js`
- JavaScript threw "showSuccess is not defined" error
- Error handler caught this and displayed generic error message
- Operations completed successfully in background, but user saw error

**Solution**:
- Added missing `showSuccess()` function to `public/static/app.js`
- Function displays green success message with check icon
- Similar to `showError()` but with green styling

**Result**: 
- User creation now shows: "User '[name]' created successfully!" ✅
- PM assignment now shows: "PM assigned successfully!" ✅
- Page automatically refreshes after 1.5s to show updated data
- No more confusing error messages for successful operations

### Admin Settings Feature Implementation (2025-11-20)

**User Request**: "so, where can I change the marketing email address?" → "Please implement the admin UI feature"

**Features Implemented**:
1. ✅ Database migration (0004_add_settings_table.sql) for configuration storage
2. ✅ Settings API endpoints (GET /api/settings/:key, POST /api/settings/update)
3. ✅ Admin dashboard settings button (blue gear icon)
4. ✅ Settings panel UI with email configuration form
5. ✅ Email validation (frontend and backend)
6. ✅ Admin role enforcement for updates
7. ✅ Draft submission integration (reads from settings table)
8. ✅ System information display panel
9. ✅ Success/error message handling
10. ✅ Audit trail (updated_by and updated_at tracking)

**Benefits**:
- No need to access Cloudflare environment variables to change email
- Changes take effect immediately
- All changes tracked with timestamp and user ID
- Professional UI with validation and helpful descriptions

**Documentation**:
- Technical details: [Admin Settings Feature](ADMIN_SETTINGS_FEATURE.md)
- User guide: [Admin Settings User Guide](ADMIN_SETTINGS_USER_GUIDE.md)

**Default Setting**: `marketing_email` defaults to `marketing@renoirgroup.com`

## Deployment Status

- **Platform**: Cloudflare Pages
- **Status**: ✅ Live in Production
- **Production URL**: https://renoir-casestudy-system.pages.dev/
- **Database**: D1 Production Database (casestudy-production)
- **Tables**: 9 tables (users, projects, sessions, responses, drafts, uploaded_files, etc.)
- **Environment Variables**: ✅ OPENAI_API_KEY, RESEND_API_KEY, MARKETING_EMAIL configured
- **Default Admin**: keith.symondson@renoirgroup.com (Password: admin123)
- **Last Deployed**: 2025-11-17 (Draft Quality Fix: Comprehensive AI prompt rewrite)

## Default Admin Account

**IMPORTANT**: After production deployment, change the default admin password immediately!

- **Email**: keith.symondson@renoirgroup.com
- **Password**: admin123
- **Role**: admin (Marketing Manager)

To change the password, you'll need to generate a new SHA-256 hash:
```bash
echo -n "your-new-password" | sha256sum
# Copy the hash and update the database
npx wrangler d1 execute casestudy-production --command="UPDATE users SET password_hash='your-hash-here' WHERE email='keith.symondson@renoirgroup.com'"
```

## Support and Contact

For issues or questions:
1. Check the logs: `pm2 logs casestudy-app`
2. Review API responses in browser console
3. Verify environment variables are set correctly
4. Ensure OpenAI and Resend API keys are valid

## License

Internal use for Renoir Consulting case study development.
