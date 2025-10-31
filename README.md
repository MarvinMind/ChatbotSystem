# Case Study Interview System

An intelligent, AI-powered system to help consultants create comprehensive case studies through structured interviews with automated quality validation.

## Project Overview

- **Name**: Case Study Interview System
- **Goal**: Streamline the case study creation process by guiding consultants through a structured 7-phase interview with AI-powered validation to ensure quality and completeness
- **Features**:
  - Interactive chatbot-style interview interface
  - 7 comprehensive phases covering all aspects of case study development
  - AI-powered answer validation using OpenAI GPT-4
  - Rule-based validation (length, numbers, percentages, financial data)
  - File upload capability for supporting documents
  - Session persistence with ability to save, edit, and resume
  - Automatic draft case study generation
  - Draft editing and review functionality
  - Email submission to marketing team via Resend

## URLs

- **Development**: https://3000-is3x1akuhowq2gjdmerbl-dfc00ec5.sandbox.novita.ai
- **Production**: (To be deployed)
- **GitHub**: (To be pushed)

## Data Architecture

### Data Models

**Sessions Table**:
- Tracks interview sessions
- Fields: id, consultant_name, consultant_email, client_name, current_phase, status, timestamps

**Responses Table**:
- Stores interview answers
- Fields: id, session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, timestamps

**Uploaded Files Table**:
- Tracks file uploads
- Fields: id, session_id, phase, file_name, file_type, file_size, r2_key, uploaded_at

**Drafts Table**:
- Stores case study drafts
- Fields: id, session_id, draft_content, version, created_at

### Storage Services

- **Cloudflare D1**: SQLite database for all structured data (sessions, responses, files metadata, drafts)
- **Cloudflare R2**: Object storage for uploaded files (documents, images, Excel, PowerPoint)
- **OpenAI API**: GPT-4o-mini for answer validation, GPT-4o for draft generation
- **Resend API**: Email delivery service for draft submissions

### Data Flow

1. Consultant starts new session → Creates entry in `sessions` table
2. Consultant answers questions → Saves to `responses` table → Validates with AI
3. Consultant uploads files → Stores in R2 → Saves metadata to `uploaded_files` table
4. Consultant completes interview → Generates draft using OpenAI → Saves to `drafts` table
5. Consultant edits draft → Creates new version in `drafts` table
6. Consultant submits → Sends email via Resend → Updates session status to 'submitted'

## The 7 Interview Phases

### Phase 1: Client and Context Foundation
- Client identification and legal structure
- Organizational context and need for change
- Must-Win targets and Gap-to-Potential analysis
- Baseline operational state and pain points
- Why Renoir was selected

### Phase 2: Project Architecture and Evolution
- Project structure and scope evolution
- Asset/site selection criteria
- Timeline with key milestones
- Stakeholder mapping (MATs, leadership, Renoir team)
- Resource allocation strategy

### Phase 3: Operating Cadence Methodology Deep-Dive
- MAT/Cadence meeting definitions
- Objectives hierarchy (objectives → key results → milestones → tasks)
- Tools and templates used
- Standard work integration
- New roles and training
- Governance structure

### Phase 4: Implementation Mechanics and Interventions
- Daily/weekly consultant activities
- Coaching methodologies and behavioral frameworks
- Process & System Effectiveness interventions
- Behavioral alignment audits
- Change management approach
- Task board improvements
- Initiative prioritization framework

### Phase 5: Measurement Systems and Data
- Baseline metrics before implementation
- Metric definitions and calculation methods
- Results quantification methodology
- Percentage improvements achieved
- Financial impact and ROI calculations
- Audit methodologies and frequencies

### Phase 6: Results Validation and Sustainability
- Client quotes and testimonials
- Sustainability mechanisms
- Ownership transfer processes
- Training programs and documentation
- Success factors and failure points
- Challenges and mitigation strategies

### Phase 7: Legal and Approval Considerations
- Client approval status
- Confidentiality constraints
- Naming/logo usage rights
- Stakeholder contact information
- Necessary corrections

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

### Starting a New Interview

1. **Access the System**: Navigate to the application URL
2. **Enter Your Details**: Provide your name and email
3. **Start Interview**: Click "Start New Interview"

### Completing the Interview

1. **Navigate Phases**: Use phase badges at top to jump between phases
2. **Answer Questions**: 
   - Type answers in text boxes or textareas
   - For file questions, click "Choose Files" to upload documents
3. **Save Progress**: Click "Save Answer" to save without validation
4. **Validate Answers**: Click "Validate & Continue" to check answer quality
5. **Improve Answers**: If validation fails, follow the AI suggestions
6. **Move Forward**: Complete Phase 1-7 at your own pace
7. **Resume Anytime**: Session is automatically saved - you can return later

### Generating the Draft

1. **Complete All Phases**: Answer all required questions
2. **Generate Draft**: Click "Generate Draft Case Study" after Phase 7
3. **Wait for AI**: System generates draft using GPT-4o (takes 1-2 minutes)
4. **Review Draft**: AI-generated case study appears in editor

### Editing and Submitting

1. **Edit Draft**: Modify the generated text as needed
2. **Save Changes**: Click "Save Changes" to update draft
3. **Submit**: Click "Submit to Marketing Team" to send via email
4. **Confirmation**: Marketing team receives email with full draft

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
│   └── 0001_initial_schema.sql  # Database schema
├── .wrangler/              # Local development files (auto-generated)
├── .dev.vars               # Local environment variables (not in git)
├── ecosystem.config.cjs    # PM2 configuration
├── wrangler.jsonc          # Cloudflare configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## API Endpoints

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
- `GET /api/phases` - Get phases configuration

## Features Completed

✅ Session creation and management
✅ 7-phase structured interview
✅ Question configuration with validation rules
✅ Rule-based validation (length, numbers, percentages, financial data)
✅ AI-powered validation using OpenAI
✅ File upload to Cloudflare R2
✅ Progress saving and session resumption
✅ Phase navigation (forward, backward, jump)
✅ Draft generation using OpenAI GPT-4o
✅ Draft editing interface
✅ Email submission via Resend
✅ Responsive UI with Tailwind CSS
✅ Real-time feedback and suggestions

## Future Enhancements

- [ ] Multi-user authentication system
- [ ] Admin dashboard for reviewing all submissions
- [ ] Export to PDF functionality
- [ ] Template customization for different case study formats
- [ ] Analytics dashboard for tracking completion rates
- [ ] Batch email notifications
- [ ] Version history comparison for drafts
- [ ] Collaborative editing features
- [ ] Integration with CMS systems
- [ ] Mobile app version

## Deployment Status

- **Platform**: Cloudflare Pages
- **Status**: ✅ Active (Development)
- **Database**: D1 (Local SQLite for development)
- **Storage**: R2 (Local for development)
- **Last Updated**: 2025-10-31

## Support and Contact

For issues or questions:
1. Check the logs: `pm2 logs casestudy-app`
2. Review API responses in browser console
3. Verify environment variables are set correctly
4. Ensure OpenAI and Resend API keys are valid

## License

Internal use for Renoir Consulting case study development.
