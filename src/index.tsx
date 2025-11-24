import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serveStatic } from 'hono/cloudflare-workers';
import type { Bindings, Session, Response, ValidationResult } from './types';
import { phases } from './questions';

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for API routes
app.use('/api/*', cors());

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }));

// ========================================
// API ROUTES
// ========================================

// ========================================
// AUTHENTICATION ENDPOINTS
// ========================================

// User login
app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json();
  
  if (!email || !password) {
    return c.json({ error: 'Email and password are required' }, 400);
  }

  try {
    // Simple password hashing (in production, use bcrypt)
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password)
    );
    const hashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    const user = await c.env.DB.prepare(`
      SELECT id, email, name, role FROM users 
      WHERE email = ? AND password_hash = ?
    `).bind(email, hashHex).first();

    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    // Update last login
    await c.env.DB.prepare(`
      UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(user.id).run();

    return c.json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error during login:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

// User registration (PM only, admin created manually)
app.post('/api/auth/register', async (c) => {
  const { email, name, password } = await c.req.json();
  
  if (!email || !name || !password) {
    return c.json({ error: 'Email, name, and password are required' }, 400);
  }

  try {
    // Hash password
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password)
    );
    const hashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    await c.env.DB.prepare(`
      INSERT INTO users (email, name, password_hash, role)
      VALUES (?, ?, ?, 'pm')
    `).bind(email, name, hashHex).run();

    const user = await c.env.DB.prepare(`
      SELECT id, email, name, role FROM users WHERE email = ?
    `).bind(email).first();

    return c.json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error during registration:', error);
    if (error.message && error.message.includes('UNIQUE')) {
      return c.json({ error: 'Email already registered' }, 400);
    }
    return c.json({ error: 'Registration failed' }, 500);
  }
});

// ========================================
// PROJECT MANAGEMENT ENDPOINTS
// ========================================

// Get all projects for a user (PM dashboard)
app.get('/api/projects/user/:userId', async (c) => {
  const userId = c.req.param('userId');

  try {
    const projects = await c.env.DB.prepare(`
      SELECT p.*, s.consultant_name, s.consultant_email
      FROM projects p
      LEFT JOIN sessions s ON p.session_id = s.id
      WHERE p.user_id = ?
      ORDER BY p.updated_at DESC
    `).bind(userId).all();

    return c.json({ success: true, projects: projects.results || [] });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

// Get all projects (Admin dashboard)
app.get('/api/projects/all', async (c) => {
  try {
    const projects = await c.env.DB.prepare(`
      SELECT p.*, s.consultant_name, s.consultant_email, u.name as pm_name, u.email as pm_email
      FROM projects p
      LEFT JOIN sessions s ON p.session_id = s.id
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.updated_at DESC
    `).all();

    return c.json({ success: true, projects: projects.results || [] });
  } catch (error) {
    console.error('Error fetching all projects:', error);
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

// Create new project
app.post('/api/projects/create', async (c) => {
  const { user_id, project_name, consultant_name, consultant_email } = await c.req.json();
  
  if (!user_id || !project_name || !consultant_name || !consultant_email) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  const sessionId = crypto.randomUUID();
  
  try {
    // Create session
    await c.env.DB.prepare(`
      INSERT INTO sessions (id, consultant_name, consultant_email, current_phase, status, user_id)
      VALUES (?, ?, ?, 1, 'in_progress', ?)
    `).bind(sessionId, consultant_name, consultant_email, user_id).run();

    // Create project
    await c.env.DB.prepare(`
      INSERT INTO projects (user_id, session_id, project_name, current_section, progress_percentage)
      VALUES (?, ?, ?, 1, 0)
    `).bind(user_id, sessionId, project_name).run();

    return c.json({ 
      success: true, 
      session_id: sessionId,
      project_name: project_name
    });
  } catch (error) {
    console.error('Error creating project:', error);
    return c.json({ error: 'Failed to create project' }, 500);
  }
});

// Update project progress
app.post('/api/projects/update-progress', async (c) => {
  const { session_id } = await c.req.json();
  
  if (!session_id) {
    return c.json({ error: 'Session ID required' }, 400);
  }

  try {
    // Calculate progress based on completed responses
    const session = await c.env.DB.prepare(`
      SELECT current_phase, status, client_name FROM sessions WHERE id = ?
    `).bind(session_id).first();

    const completedCount = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM responses 
      WHERE session_id = ? AND is_complete = 1
    `).bind(session_id).first();

    // Total questions across all 5 sections (approximate)
    const totalQuestions = 21;
    const progress = Math.min(100, Math.round((completedCount.count / totalQuestions) * 100));

    // Update project
    await c.env.DB.prepare(`
      UPDATE projects 
      SET progress_percentage = ?,
          current_section = ?,
          client_name = ?,
          status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE session_id = ?
    `).bind(progress, session.current_phase, session.client_name, session.status, session_id).run();

    return c.json({ success: true, progress });
  } catch (error) {
    console.error('Error updating progress:', error);
    return c.json({ error: 'Failed to update progress' }, 500);
  }
});

// ========================================
// ADMIN USER MANAGEMENT ENDPOINTS
// ========================================

// Get all users (admin only)
app.get('/api/admin/users', async (c) => {
  try {
    const users = await c.env.DB.prepare(`
      SELECT id, email, name, role, created_at, last_login, last_password_change
      FROM users
      ORDER BY role, name
    `).all();

    return c.json({ success: true, users: users.results || [] });
  } catch (error) {
    console.error('Error fetching users:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Create new user (admin only)
app.post('/api/admin/users/create', async (c) => {
  const { email, name, password, role } = await c.req.json();
  
  if (!email || !name || !password || !role) {
    return c.json({ success: false, message: 'All fields are required' }, 200);
  }

  if (!['pm', 'operations_manager', 'marketing_manager', 'admin'].includes(role)) {
    return c.json({ success: false, message: 'Invalid role' }, 200);
  }

  try {
    // Check if user already exists
    const existing = await c.env.DB.prepare(`
      SELECT id FROM users WHERE email = ?
    `).bind(email).first();

    if (existing) {
      return c.json({ success: false, message: 'User with this email already exists' }, 200);
    }

    // Hash password
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password)
    );
    const hashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Insert new user
    await c.env.DB.prepare(`
      INSERT INTO users (email, name, password_hash, role, last_password_change)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(email, name, hashHex, role).run();

    return c.json({ success: true, message: 'User created successfully' });
  } catch (error) {
    console.error('Error creating user:', error);
    return c.json({ success: false, message: 'Failed to create user' }, 500);
  }
});

// Update user password (admin only)
app.post('/api/admin/users/change-password', async (c) => {
  const { user_id, new_password } = await c.req.json();
  
  if (!user_id || !new_password) {
    return c.json({ success: false, message: 'User ID and new password are required' }, 200);
  }

  try {
    // Hash new password
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(new_password)
    );
    const hashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Update password
    await c.env.DB.prepare(`
      UPDATE users 
      SET password_hash = ?, last_password_change = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(hashHex, user_id).run();

    return c.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error updating password:', error);
    return c.json({ success: false, message: 'Failed to update password' }, 500);
  }
});

// Delete user (admin only)
app.delete('/api/admin/users/:userId', async (c) => {
  const userId = parseInt(c.req.param('userId'));
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  try {
    // Check if user exists
    const user = await c.env.DB.prepare(`
      SELECT id, email FROM users WHERE id = ?
    `).bind(userId).first();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Delete user (cascade will handle related records)
    await c.env.DB.prepare(`
      DELETE FROM users WHERE id = ?
    `).bind(userId).run();

    return c.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// Delete user (POST version for frontend compatibility)
app.post('/api/admin/users/delete', async (c) => {
  const { user_id } = await c.req.json();
  
  if (!user_id) {
    return c.json({ success: false, message: 'User ID is required' }, 200);
  }

  try {
    // Check if user exists
    const user = await c.env.DB.prepare(`
      SELECT id, email FROM users WHERE id = ?
    `).bind(user_id).first();

    if (!user) {
      return c.json({ success: false, message: 'User not found' }, 200);
    }

    // Delete user (cascade will handle related records)
    await c.env.DB.prepare(`
      DELETE FROM users WHERE id = ?
    `).bind(user_id).run();

    return c.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ success: false, message: 'Failed to delete user' }, 500);
  }
});

// Get all PMs (for assignment dropdown)
app.get('/api/admin/pms', async (c) => {
  try {
    const pms = await c.env.DB.prepare(`
      SELECT id, email, name
      FROM users
      WHERE role = 'pm'
      ORDER BY name
    `).all();

    return c.json({ success: true, pms: pms.results || [] });
  } catch (error) {
    console.error('Error fetching PMs:', error);
    return c.json({ error: 'Failed to fetch PMs' }, 500);
  }
});

// Get all Operations Managers (for assignment dropdown)
app.get('/api/admin/oms', async (c) => {
  try {
    const oms = await c.env.DB.prepare(`
      SELECT id, email, name
      FROM users
      WHERE role = 'operations_manager'
      ORDER BY name
    `).all();

    return c.json({ success: true, oms: oms.results || [] });
  } catch (error) {
    console.error('Error fetching OMs:', error);
    return c.json({ error: 'Failed to fetch OMs' }, 500);
  }
});

// Assign PM to Operations Manager
app.post('/api/admin/assign-pm', async (c) => {
  const { pm_user_id, om_user_id, assigned_by } = await c.req.json();
  
  if (!pm_user_id || !om_user_id) {
    return c.json({ success: false, message: 'PM and OM IDs are required' }, 200);
  }

  try {
    // Check if assignment already exists
    const existing = await c.env.DB.prepare(`
      SELECT id FROM pm_assignments 
      WHERE pm_user_id = ? AND om_user_id = ?
    `).bind(pm_user_id, om_user_id).first();

    if (existing) {
      return c.json({ success: false, message: 'This PM is already assigned to this OM' }, 200);
    }

    // Create assignment
    await c.env.DB.prepare(`
      INSERT INTO pm_assignments (pm_user_id, om_user_id, assigned_by)
      VALUES (?, ?, ?)
    `).bind(pm_user_id, om_user_id, assigned_by || null).run();

    return c.json({ success: true, message: 'PM assigned successfully' });
  } catch (error) {
    console.error('Error assigning PM:', error);
    return c.json({ success: false, message: 'Failed to assign PM' }, 500);
  }
});

// Remove PM assignment
app.delete('/api/admin/assign-pm/:pmUserId/:omUserId', async (c) => {
  const pmUserId = parseInt(c.req.param('pmUserId'));
  const omUserId = parseInt(c.req.param('omUserId'));
  
  try {
    await c.env.DB.prepare(`
      DELETE FROM pm_assignments 
      WHERE pm_user_id = ? AND om_user_id = ?
    `).bind(pmUserId, omUserId).run();

    return c.json({ success: true, message: 'Assignment removed successfully' });
  } catch (error) {
    console.error('Error removing assignment:', error);
    return c.json({ error: 'Failed to remove assignment' }, 500);
  }
});

// Remove PM assignment (POST version for frontend compatibility)
app.post('/api/admin/remove-assignment', async (c) => {
  const { pm_user_id, om_user_id } = await c.req.json();
  
  if (!pm_user_id || !om_user_id) {
    return c.json({ success: false, message: 'PM and OM IDs are required' }, 200);
  }
  
  try {
    await c.env.DB.prepare(`
      DELETE FROM pm_assignments 
      WHERE pm_user_id = ? AND om_user_id = ?
    `).bind(pm_user_id, om_user_id).run();

    return c.json({ success: true, message: 'Assignment removed successfully' });
  } catch (error) {
    console.error('Error removing assignment:', error);
    return c.json({ success: false, message: 'Failed to remove assignment' }, 500);
  }
});

// Get PM assignments for an Operations Manager
app.get('/api/admin/om-assignments/:omUserId', async (c) => {
  const omUserId = parseInt(c.req.param('omUserId'));
  
  try {
    const assignments = await c.env.DB.prepare(`
      SELECT 
        pa.id,
        pa.pm_user_id,
        u.name as pm_name,
        u.email as pm_email,
        pa.assigned_at
      FROM pm_assignments pa
      JOIN users u ON pa.pm_user_id = u.id
      WHERE pa.om_user_id = ?
      ORDER BY u.name
    `).bind(omUserId).all();

    return c.json({ success: true, assignments: assignments.results || [] });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return c.json({ error: 'Failed to fetch assignments' }, 500);
  }
});

// Get all PM-OM assignments (for admin panel)
app.get('/api/admin/pm-assignments', async (c) => {
  try {
    const assignments = await c.env.DB.prepare(`
      SELECT 
        pa.id,
        pa.pm_user_id,
        pa.om_user_id,
        pa.assigned_at,
        pm_user.name as pm_name,
        pm_user.email as pm_email,
        om_user.name as om_name,
        om_user.email as om_email
      FROM pm_assignments pa
      JOIN users pm_user ON pa.pm_user_id = pm_user.id
      JOIN users om_user ON pa.om_user_id = om_user.id
      ORDER BY pa.assigned_at DESC
    `).all();

    return c.json({ success: true, assignments: assignments.results || [] });
  } catch (error) {
    console.error('Error fetching PM assignments:', error);
    return c.json({ error: 'Failed to fetch PM assignments' }, 500);
  }
});

// Get projects for Operations Manager (their assigned PMs' projects)
app.get('/api/projects/om/:omUserId', async (c) => {
  const omUserId = parseInt(c.req.param('omUserId'));
  
  try {
    const projects = await c.env.DB.prepare(`
      SELECT 
        p.*,
        u.name as pm_name,
        u.email as pm_email
      FROM projects p
      JOIN users u ON p.user_id = u.id
      JOIN pm_assignments pa ON pa.pm_user_id = p.user_id
      WHERE pa.om_user_id = ?
      ORDER BY p.updated_at DESC
    `).bind(omUserId).all();

    return c.json({ success: true, projects: projects.results || [] });
  } catch (error) {
    console.error('Error fetching OM projects:', error);
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

// Create new session
app.post('/api/session/create', async (c) => {
  const { consultant_name, consultant_email } = await c.req.json();
  
  if (!consultant_name || !consultant_email) {
    return c.json({ error: 'Consultant name and email are required' }, 400);
  }

  const sessionId = crypto.randomUUID();
  
  try {
    await c.env.DB.prepare(`
      INSERT INTO sessions (id, consultant_name, consultant_email, current_phase, status)
      VALUES (?, ?, ?, 1, 'in_progress')
    `).bind(sessionId, consultant_name, consultant_email).run();

    return c.json({ 
      success: true, 
      session_id: sessionId,
      message: 'Session created successfully'
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return c.json({ error: 'Failed to create session' }, 500);
  }
});

// Get session details
app.get('/api/session/:sessionId', async (c) => {
  const sessionId = c.req.param('sessionId');
  
  try {
    const session = await c.env.DB.prepare(`
      SELECT * FROM sessions WHERE id = ?
    `).bind(sessionId).first<Session>();

    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    return c.json({ success: true, session });
  } catch (error) {
    console.error('Error fetching session:', error);
    return c.json({ error: 'Failed to fetch session' }, 500);
  }
});

// Get all responses for a session
app.get('/api/session/:sessionId/responses', async (c) => {
  const sessionId = c.req.param('sessionId');
  
  try {
    const responses = await c.env.DB.prepare(`
      SELECT * FROM responses WHERE session_id = ? ORDER BY phase, question_id
    `).bind(sessionId).all<Response>();

    return c.json({ success: true, responses: responses.results || [] });
  } catch (error) {
    console.error('Error fetching responses:', error);
    return c.json({ error: 'Failed to fetch responses' }, 500);
  }
});

// Save or update response
app.post('/api/response/save', async (c) => {
  const { session_id, phase, question_id, question_text, answer } = await c.req.json();
  
  if (!session_id || !phase || !question_id) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  try {
    // Check if response already exists
    const existing = await c.env.DB.prepare(`
      SELECT id FROM responses WHERE session_id = ? AND question_id = ?
    `).bind(session_id, question_id).first<{ id: number }>();

    if (existing) {
      // Update existing response
      await c.env.DB.prepare(`
        UPDATE responses 
        SET answer = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(answer, existing.id).run();
    } else {
      // Insert new response
      await c.env.DB.prepare(`
        INSERT INTO responses (session_id, phase, question_id, question_text, answer, is_complete)
        VALUES (?, ?, ?, ?, ?, 0)
      `).bind(session_id, phase, question_id, question_text, answer).run();
    }

    // Update session timestamp
    await c.env.DB.prepare(`
      UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(session_id).run();

    return c.json({ success: true, message: 'Response saved' });
  } catch (error) {
    console.error('Error saving response:', error);
    return c.json({ error: 'Failed to save response' }, 500);
  }
});

// Validate response with AI
app.post('/api/response/validate', async (c) => {
  const { question_id, question_text, answer, validation_prompt, validation_rules } = await c.req.json();
  
  if (!answer || answer.trim().length === 0) {
    return c.json({ 
      isValid: false, 
      feedback: 'Please provide an answer before continuing.',
      suggestions: []
    });
  }

  // Rule-based validation first
  const rules = validation_rules || {};
  
  // DISABLED: Formatting validation - Accept all formatting including bullet points, numbered lists, etc.
  // The PM should be able to use whatever formatting they prefer without AI complaining
  // Only check for actual problems, not formatting preferences
  
  // Check minimum length
  if (rules.minLength && answer.length < rules.minLength) {
    return c.json({
      isValid: false,
      feedback: `Your answer is too brief. Please provide more detail (at least ${rules.minLength} characters). Current length: ${answer.length}`,
      suggestions: ['Add more specific details', 'Include concrete examples', 'Provide quantitative data where applicable']
    });
  }

  // Check for numbers if required
  if (rules.requiresNumbers) {
    const hasNumbers = /\d+/.test(answer);
    if (!hasNumbers) {
      return c.json({
        isValid: false,
        feedback: 'This question requires specific numbers or quantitative data. Please include actual metrics, percentages, or numerical values.',
        suggestions: ['Add baseline metrics', 'Include target numbers', 'Specify quantities or percentages']
      });
    }
  }

  // Check for percentages if required
  if (rules.requiresPercentages) {
    const hasPercentages = /%|percent/i.test(answer);
    if (!hasPercentages) {
      return c.json({
        isValid: false,
        feedback: 'Please include percentage improvements or percentage-based metrics in your answer.',
        suggestions: ['Specify percentage changes', 'Include before/after percentages', 'Add percentage-based targets']
      });
    }
  }

  // Check for financial data if required
  if (rules.requiresFinancialData) {
    const hasFinancial = /\$|£|€|USD|GBP|EUR|ROI|revenue|cost|saving|million|thousand/i.test(answer);
    if (!hasFinancial) {
      return c.json({
        isValid: false,
        feedback: 'This question requires financial data such as costs, savings, ROI, or revenue figures.',
        suggestions: ['Add financial impact numbers', 'Include ROI calculations', 'Specify cost savings or revenue improvements']
      });
    }
  }

  // AI validation if enabled
  if (rules.aiValidation && validation_prompt) {
    try {
      const aiValidation = await validateWithOpenAI(
        c.env.OPENAI_API_KEY,
        question_text,
        answer,
        validation_prompt
      );
      
      return c.json(aiValidation);
    } catch (error) {
      console.error('AI validation error:', error);
      // If AI validation fails, accept the response if it passed rule-based validation
      return c.json({
        isValid: true,
        feedback: 'Your answer has been saved. (AI validation temporarily unavailable)',
        suggestions: []
      });
    }
  }

  return c.json({
    isValid: true,
    feedback: 'Great! Your answer looks good.',
    suggestions: []
  });
});

// Mark response as complete
app.post('/api/response/complete', async (c) => {
  const { session_id, question_id } = await c.req.json();
  
  try {
    await c.env.DB.prepare(`
      UPDATE responses 
      SET is_complete = 1, updated_at = CURRENT_TIMESTAMP
      WHERE session_id = ? AND question_id = ?
    `).bind(session_id, question_id).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Error marking response complete:', error);
    return c.json({ error: 'Failed to mark response as complete' }, 500);
  }
});

// Research client information using OpenAI
app.post('/api/research/client', async (c) => {
  const { client_name } = await c.req.json();
  
  if (!client_name || client_name.trim().length < 3) {
    return c.json({ error: 'Client name is required' }, 400);
  }

  try {
    const apiKey = c.env.OPENAI_API_KEY;
    if (!apiKey) {
      return c.json({ error: 'OpenAI API key not configured' }, 500);
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a business research assistant helping consultants gather client background information. Provide factual, publicly available information about companies. If you don't have current information, indicate what you know and what might be outdated. Keep responses concise but informative (150-250 words).`
          },
          {
            role: 'user',
            content: `Please provide background information about: ${client_name}

Include if available:
- Industry sector and business model
- Company size (employees, revenue if public)
- Geographic presence and operations
- Key products/services
- Recent notable developments or challenges

If this is a specific business unit or division, focus on that unit's context within the larger organization.

Format the response as clear, readable paragraphs.`
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return c.json({ error: 'Failed to research client information' }, 500);
    }

    const data = await response.json();
    const clientInfo = data.choices[0].message.content;

    return c.json({ 
      success: true, 
      client_info: clientInfo,
      disclaimer: 'This information was generated by AI and may not be current. Please review and update as needed.'
    });
  } catch (error) {
    console.error('Error researching client:', error);
    return c.json({ error: 'Failed to research client information' }, 500);
  }
});

// Update session phase
app.post('/api/session/update-phase', async (c) => {
  const { session_id, phase } = await c.req.json();
  
  try {
    await c.env.DB.prepare(`
      UPDATE sessions 
      SET current_phase = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(phase, session_id).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating phase:', error);
    return c.json({ error: 'Failed to update phase' }, 500);
  }
});

// File upload endpoint
app.post('/api/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  const sessionId = formData.get('session_id') as string;
  const phase = parseInt(formData.get('phase') as string);
  const questionId = formData.get('question_id') as string;
  
  if (!file || !sessionId || !phase || !questionId) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  // Check if R2 is available
  if (!c.env.R2) {
    return c.json({ 
      error: 'File uploads are not enabled. Please enable R2 in Cloudflare dashboard.' 
    }, 503);
  }

  try {
    const fileBuffer = await file.arrayBuffer();
    const r2Key = `${sessionId}/${phase}/${questionId}/${Date.now()}-${file.name}`;
    
    await c.env.R2.put(r2Key, fileBuffer, {
      httpMetadata: {
        contentType: file.type
      }
    });

    // Save file metadata to database
    await c.env.DB.prepare(`
      INSERT INTO uploaded_files (session_id, phase, question_id, file_name, file_type, file_size, r2_key)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(sessionId, phase, questionId, file.name, file.type, file.size, r2Key).run();

    return c.json({ 
      success: true, 
      message: 'File uploaded successfully',
      file_name: file.name
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return c.json({ error: 'Failed to upload file' }, 500);
  }
});

// Get uploaded files for session
app.get('/api/session/:sessionId/files', async (c) => {
  const sessionId = c.req.param('sessionId');
  
  try {
    const files = await c.env.DB.prepare(`
      SELECT * FROM uploaded_files WHERE session_id = ? ORDER BY phase, uploaded_at
    `).bind(sessionId).all();

    return c.json({ success: true, files: files.results || [] });
  } catch (error) {
    console.error('Error fetching files:', error);
    return c.json({ error: 'Failed to fetch files' }, 500);
  }
});

// Delete uploaded file
app.delete('/api/upload/:fileId', async (c) => {
  const fileId = c.req.param('fileId');
  
  try {
    // Get file info first
    const fileInfo = await c.env.DB.prepare(`
      SELECT r2_key FROM uploaded_files WHERE id = ?
    `).bind(fileId).first<{ r2_key: string }>();
    
    if (!fileInfo) {
      return c.json({ error: 'File not found' }, 404);
    }
    
    // Delete from R2 if available
    if (c.env.R2) {
      try {
        await c.env.R2.delete(fileInfo.r2_key);
      } catch (r2Error) {
        console.error('Error deleting from R2:', r2Error);
        // Continue even if R2 delete fails
      }
    }
    
    // Delete from database
    await c.env.DB.prepare(`
      DELETE FROM uploaded_files WHERE id = ?
    `).bind(fileId).run();
    
    return c.json({ 
      success: true, 
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    return c.json({ error: 'Failed to delete file' }, 500);
  }
});

// Generate draft case study
app.post('/api/draft/generate', async (c) => {
  const { session_id } = await c.req.json();
  
  try {
    // Get all responses
    const responses = await c.env.DB.prepare(`
      SELECT * FROM responses WHERE session_id = ? ORDER BY phase, question_id
    `).bind(session_id).all<Response>();

    // Get session details
    const session = await c.env.DB.prepare(`
      SELECT * FROM sessions WHERE id = ?
    `).bind(session_id).first<Session>();

    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    // Generate draft using OpenAI
    const draftContent = await generateDraftWithAI(
      c.env.OPENAI_API_KEY,
      session,
      responses.results || []
    );

    // Save draft to database
    await c.env.DB.prepare(`
      INSERT INTO drafts (session_id, draft_content, version)
      VALUES (?, ?, 1)
    `).bind(session_id, draftContent).run();

    // Update session status
    await c.env.DB.prepare(`
      UPDATE sessions SET status = 'draft_ready', updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(session_id).run();

    return c.json({ 
      success: true, 
      draft: draftContent,
      message: 'Draft generated successfully'
    });
  } catch (error) {
    console.error('Error generating draft:', error);
    return c.json({ error: 'Failed to generate draft' }, 500);
  }
});

// Update draft
app.post('/api/draft/update', async (c) => {
  const { session_id, draft_content } = await c.req.json();
  
  try {
    // Get current version
    const latestDraft = await c.env.DB.prepare(`
      SELECT version FROM drafts WHERE session_id = ? ORDER BY version DESC LIMIT 1
    `).bind(session_id).first<{ version: number }>();

    const newVersion = (latestDraft?.version || 0) + 1;

    // Save new version
    await c.env.DB.prepare(`
      INSERT INTO drafts (session_id, draft_content, version)
      VALUES (?, ?, ?)
    `).bind(session_id, draft_content, newVersion).run();

    return c.json({ success: true, version: newVersion });
  } catch (error) {
    console.error('Error updating draft:', error);
    return c.json({ error: 'Failed to update draft' }, 500);
  }
});

// Get latest draft
app.get('/api/draft/:sessionId', async (c) => {
  const sessionId = c.req.param('sessionId');
  
  try {
    const draft = await c.env.DB.prepare(`
      SELECT * FROM drafts WHERE session_id = ? ORDER BY version DESC LIMIT 1
    `).bind(sessionId).first();

    if (!draft) {
      return c.json({ error: 'No draft found' }, 404);
    }

    return c.json({ success: true, draft });
  } catch (error) {
    console.error('Error fetching draft:', error);
    return c.json({ error: 'Failed to fetch draft' }, 500);
  }
});

// Submit draft via email
app.post('/api/draft/submit', async (c) => {
  const { session_id, pm_boss_email } = await c.req.json();
  
  try {
    // Get session and draft
    const session = await c.env.DB.prepare(`
      SELECT * FROM sessions WHERE id = ?
    `).bind(session_id).first<Session>();

    const draft = await c.env.DB.prepare(`
      SELECT * FROM drafts WHERE session_id = ? ORDER BY version DESC LIMIT 1
    `).bind(session_id).first<{ draft_content: string }>();

    if (!session || !draft) {
      return c.json({ error: 'Session or draft not found' }, 404);
    }

    // Get uploaded files from database
    const uploadedFiles = await c.env.DB.prepare(`
      SELECT * FROM uploaded_files WHERE session_id = ? ORDER BY uploaded_at
    `).bind(session_id).all();

    // Retrieve files from R2 and prepare attachments
    const attachments: Array<{filename: string, content: string}> = [];
    
    if (c.env.R2 && uploadedFiles.results && uploadedFiles.results.length > 0) {
      for (const fileRecord of uploadedFiles.results as any[]) {
        try {
          const r2Object = await c.env.R2.get(fileRecord.r2_key);
          if (r2Object) {
            const arrayBuffer = await r2Object.arrayBuffer();
            const base64Content = btoa(
              String.fromCharCode(...new Uint8Array(arrayBuffer))
            );
            attachments.push({
              filename: fileRecord.file_name,
              content: base64Content
            });
          }
        } catch (fileError) {
          console.error(`Error retrieving file ${fileRecord.file_name}:`, fileError);
          // Continue with other files even if one fails
        }
      }
    }

    // Update project with PM boss email if provided
    if (pm_boss_email && pm_boss_email.trim()) {
      await c.env.DB.prepare(`
        UPDATE projects SET pm_boss_email = ? WHERE session_id = ?
      `).bind(pm_boss_email.trim(), session_id).run();
    }

    // Get marketing email from settings (fallback to env variable)
    let marketingEmail = c.env.MARKETING_EMAIL;
    try {
      const setting = await c.env.DB.prepare(`
        SELECT value FROM settings WHERE key = 'marketing_email'
      `).first<{ value: string }>();
      
      if (setting && setting.value) {
        marketingEmail = setting.value;
      }
    } catch (error) {
      console.log('Using environment variable for marketing email');
    }

    // Check if Resend API key is configured
    if (!c.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY environment variable is not configured. Please add it in Cloudflare Pages settings.');
    }

    // Send email via Resend with attachments
    await sendEmailViaResend(
      c.env.RESEND_API_KEY,
      marketingEmail,
      pm_boss_email,
      session,
      draft.draft_content,
      attachments
    );

    // Update session status and project submitted_at
    await c.env.DB.prepare(`
      UPDATE sessions SET status = 'submitted', updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(session_id).run();

    await c.env.DB.prepare(`
      UPDATE projects SET status = 'submitted', submitted_at = CURRENT_TIMESTAMP WHERE session_id = ?
    `).bind(session_id).run();

    const recipientInfo = pm_boss_email && pm_boss_email.trim() 
      ? 'marketing team and PM\'s manager' 
      : 'marketing team';

    return c.json({ 
      success: true, 
      message: `Draft submitted successfully to ${recipientInfo} with ${attachments.length} attachment(s)`
    });
  } catch (error) {
    console.error('Error submitting draft:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to submit draft';
    return c.json({ 
      error: 'Failed to submit draft', 
      details: errorMessage,
      hint: errorMessage.includes('Resend API') ? 'Email service may not be configured properly' : undefined
    }, 500);
  }
});

// Get phases configuration
app.get('/api/phases', (c) => {
  return c.json({ success: true, phases });
});

// Get countries list
app.get('/api/countries', async (c) => {
  // Import countries dynamically
  const { countries } = await import('./countryData');
  return c.json({ success: true, countries });
});

// Get industries list
app.get('/api/industries', async (c) => {
  // Import industries dynamically
  const { industries } = await import('./industryData');
  return c.json({ success: true, industries });
});

// Get sectors for a specific industry
app.get('/api/sectors/:industry', async (c) => {
  const industry = c.req.param('industry');
  // Import function dynamically
  const { getSectorsForIndustry } = await import('./industryData');
  const sectors = getSectorsForIndustry(industry);
  return c.json({ success: true, sectors });
});

// ========================================
// SETTINGS MANAGEMENT (Admin Only)
// ========================================

// Get a specific setting
app.get('/api/settings/:key', async (c) => {
  const key = c.req.param('key');
  
  try {
    const setting = await c.env.DB.prepare(`
      SELECT * FROM settings WHERE key = ?
    `).bind(key).first();

    if (!setting) {
      return c.json({ error: 'Setting not found' }, 404);
    }

    return c.json({ success: true, setting });
  } catch (error) {
    console.error('Error fetching setting:', error);
    return c.json({ error: 'Failed to fetch setting' }, 500);
  }
});

// Get all settings
app.get('/api/settings', async (c) => {
  try {
    const settings = await c.env.DB.prepare(`
      SELECT * FROM settings ORDER BY key
    `).all();

    return c.json({ success: true, settings: settings.results });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return c.json({ error: 'Failed to fetch settings' }, 500);
  }
});

// Update a setting (Admin only)
app.post('/api/settings/update', async (c) => {
  const { key, value, user_id } = await c.req.json();
  
  try {
    // Check if user is admin
    const user = await c.env.DB.prepare(`
      SELECT role FROM users WHERE id = ?
    `).bind(user_id).first<{ role: string }>();

    if (!user || user.role !== 'admin') {
      return c.json({ error: 'Unauthorized. Admin access required.' }, 403);
    }

    // Update or insert setting
    await c.env.DB.prepare(`
      INSERT INTO settings (key, value, updated_by, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET 
        value = excluded.value,
        updated_by = excluded.updated_by,
        updated_at = CURRENT_TIMESTAMP
    `).bind(key, value, user_id).run();

    return c.json({ 
      success: true, 
      message: 'Setting updated successfully' 
    });
  } catch (error) {
    console.error('Error updating setting:', error);
    return c.json({ error: 'Failed to update setting' }, 500);
  }
});

// ========================================
// HELPER FUNCTIONS
// ========================================

async function validateWithOpenAI(
  apiKey: string,
  question: string,
  answer: string,
  validationPrompt: string
): Promise<ValidationResult> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a HELPFUL quality checker for Renoir Consulting case studies. Focus ONLY on whether the question is answered with substance.

CRITICAL: IGNORE ALL FORMATTING
- Bullet points (•, ○, -, 1., 2., 3.) are EXCELLENT and preferred
- Numbered lists are EXCELLENT and preferred  
- Brief phrases like "3:1 ROI, US$1m cost" are PERFECTLY ACCEPTABLE
- Strategic frameworks with pillars/sections are EXCELLENT
- Accept ALL punctuation, spacing, and formatting styles

ONLY REJECT IF:
- Answer is completely empty or just "N/A" without explanation
- Answer doesn't address the question at all
- Answer is truly nonsensical (random characters only)
- Answer is generic placeholder text ("TBD", "Coming soon", "Will add later")

ALWAYS ACCEPT IF:
- Answer provides ANY relevant information to the question
- Answer includes specific details, names, numbers, or examples
- Answer uses bullet points or numbered lists (this is GOOD formatting)
- Answer is brief but contains substance

${validationPrompt}

Remember: Bullet points and numbered lists are EXCELLENT. Brief answers with substance are ACCEPTABLE. Focus ONLY on whether the question is answered, not how it's formatted.`
        },
        {
          role: 'user',
          content: `Question: "${question}"\n\nAnswer: "${answer}"\n\nDoes this answer provide relevant information to the question?

IGNORE: Formatting, spelling, grammar, punctuation, bullet points, numbered lists, line breaks
FOCUS: Does the answer contain substance and relevant information?

ACCEPT if answer has:
- Specific details, names, numbers, or examples
- Relevant information that addresses the question
- Brief but substantive responses (e.g., "3:1 ROI, US$1m cost")
- Bullet points or numbered lists with content

REJECT only if:
- Completely empty or just placeholder text
- Doesn't address the question at all
- Truly nonsensical (random characters)

Respond in JSON format with:
- isValid (boolean): true if answer provides relevant substance
- feedback (string): brief acknowledgment if valid, specific issue if invalid
- suggestions (array of strings): empty if valid, 1-2 specific improvements if invalid`
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    throw new Error('OpenAI API request failed');
  }

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.content);
  
  return {
    isValid: result.isValid || false,
    feedback: result.feedback || 'Please provide more detail.',
    suggestions: result.suggestions || []
  };
}

async function generateDraftWithAI(
  apiKey: string,
  session: Session,
  responses: Response[]
): Promise<string> {
  // Organize responses by phase
  const responsesByPhase: { [key: number]: Response[] } = {};
  responses.forEach(r => {
    if (!responsesByPhase[r.phase]) {
      responsesByPhase[r.phase] = [];
    }
    responsesByPhase[r.phase].push(r);
  });

  // Build context for AI with EXPLICIT data
  let context = `===== INTERVIEW DATA - USE THIS INFORMATION EXACTLY AS PROVIDED =====\n\n`;
  context += `Project Manager: ${session.consultant_name} (${session.consultant_email})\n`;
  context += `Client Organization: ${session.client_name || '[Client name not provided]'}\n\n`;
  
  context += `===== COMPLETE INTERVIEW RESPONSES =====\n`;
  context += `You MUST use the exact information provided below. Do NOT invent, fabricate, or hallucinate ANY details.\n\n`;

  // Changed from 7 to 5 sections - with clear labels
  const sectionLabels = {
    1: 'CLIENT & CONTEXT FOUNDATION',
    2: 'THE WHY (Analysis & Business Case) - NOTE: Q3 contains TARGETS/GOALS, not final results',
    3: 'THE HOW (Methodology & Tools) - NOTE: Q3-Q(N+2) contain detailed methodology that MUST be covered',
    4: 'THE WHAT (Results & Impact) - NOTE: These are ACTUAL FINAL RESULTS',
    5: 'WRAP-UP & APPROVALS'
  };
  
  for (let phase = 1; phase <= 5; phase++) {
    if (responsesByPhase[phase]) {
      context += `\n===== SECTION ${phase}: ${sectionLabels[phase]} =====\n`;
      responsesByPhase[phase].forEach(r => {
        context += `\n[QUESTION ID: ${r.question_id}]\n`;
        context += `Q: ${r.question_text}\n`;
        context += `A: ${r.answer || '[No answer provided]'}\n`;
        if (r.validation_feedback) {
          context += `[Note: ${r.validation_feedback}]\n`;
        }
        
        // Add special notes for critical questions
        if (r.question_id === 'business_case') {
          context += `[CRITICAL: This is the BUSINESS CASE TARGET - not the final result!]\n`;
        }
        if (r.question_id === 'headline_numbers') {
          context += `[CRITICAL: These are the ACTUAL FINAL RESULTS achieved]\n`;
        }
      });
    }
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert case study writer for Renoir Consulting. Your task is to transform interview data into a compelling, detailed case study that marketing can use with minimal editing.

===== ABSOLUTE NON-NEGOTIABLE RULES =====
1. Extract and use ALL relevant information from the interview
2. NEVER fabricate, invent, or hallucinate ANY details
3. Copy numbers, percentages, and financial data EXACTLY as provided
4. If data is missing, write: "[Information to be provided]"
5. Copy quotes VERBATIM or write: "[Client testimonial to be obtained]"
6. Use the PM's exact terminology and phrasing
7. Be comprehensive - extract EVERYTHING relevant from each response

===== CASE STUDY STRUCTURE (Follow this EXACTLY) =====

## SECTION 1: EXECUTIVE SUMMARY (3-4 paragraphs, ~300 words)

Paragraph 1 - CLIENT CONTEXT:
- Company name, industry, sector, location (from Section 1 Q1-3)
- What the client does, their role in the industry
- Size indicators if mentioned (employees, revenue, operations)
- Use ALL context provided in Section 1 Q4 (client background)

Paragraph 2 - THE CHALLENGE:
- Why they needed Renoir (from Section 1 Q5)
- Initial concerns and pain points (from Section 2 Q1)
- Key problems identified in gap analysis (from Section 2 Q2)
- Use specific details, not generic statements

Paragraph 3 - THE SOLUTION:
- High-level approach taken
- Project duration and team structure (from Section 3 Q1)
- Number and focus of MATs (from Section 3 Q2)
- Key methodologies used (from Section 3)

Paragraph 4 - THE RESULTS:
- Copy the 3-5 most impressive results from Section 4 Q1 EXACTLY
- Include BOTH percentages AND dollar amounts as provided
- Emphasize the impact and scale of achievement

## SECTION 2: THE CHALLENGE (2-3 paragraphs, ~400 words)

Paragraph 1 - ORGANIZATIONAL CONTEXT:
- Expand on client background from Section 1 Q4
- Why Renoir was selected (from Section 1 Q5)
- Market or operational pressures they faced
- Use ALL relevant context provided

Paragraph 2 - SPECIFIC PROBLEMS:
- Extract ALL problems from Section 2 Q1 (initial concerns)
- Detail the gaps identified from Section 2 Q2 (gap analysis)
- Be specific about processes, systems, or behaviors that weren't working
- Use exact terminology from the PM's responses

Paragraph 3 - BUSINESS CASE:
- State this is what was AGREED TO in the analysis (from Section 2 Q3)
- Copy the business case targets EXACTLY as provided
- Label clearly as "proposed outcomes" or "target savings"
- Include ROI, payback period, financial targets
- IMPORTANT: Make clear these are TARGETS, not achieved results

## SECTION 3: THE SOLUTION (3-5 paragraphs, ~600-800 words - BE COMPREHENSIVE)

Paragraph 1 - PROJECT STRUCTURE:
- Timeline and phases from Section 3 Q1
- Team composition: Renoir team + client taskforce (from Section 1 Q7)
- Project governance and structure
- Key stakeholders involved

Paragraph 2 - WORKSTREAMS AND MATs:
- Number of MATs/workstreams from Section 3 Q2
- Focus area of each MAT
- Extract ALL details about MAT structure from Section 3 Q3-Q(N)

FOR EACH MAT (from Section 3 Q3-Q(N)):
Create a subsection with:
"MAT [Number]: [Name/Focus]"
- The specific problem this MAT addressed
- The solution/tool/methodology implemented
- The approach taken
- Extract EVERY detail provided in each MAT response

Paragraph 3 - RENOIR METHODOLOGY:
- Extract ALL methodology details from Section 3 Q(N+1)
- Cadence (daily, weekly meetings)
- Coaching approach and training provided
- Governance processes
- Management routines established
- Tools and systems implemented
- Be specific about HOW work was done

Paragraph 4 - IMPLEMENTATION APPROACH:
- Daily consultant activities from Section 3 Q(N+2)
- What consultants actually did day-to-day
- How solutions were deployed
- Change management approach
- Stakeholder engagement

Paragraph 5 - KEY ENABLERS (if mentioned):
- Systems implemented (dashboards, trackers, etc.)
- Process changes
- Communication strategies
- Resistance handling
- Any other enabling factors mentioned

## SECTION 4: RESULTS (2-3 paragraphs, ~300-400 words)

Paragraph 1 - HEADLINE ACHIEVEMENTS:
- Copy ALL results from Section 4 Q1 EXACTLY as written
- Include BOTH percentages AND dollar amounts
- Use bullet points if multiple results
- Do NOT summarize or consolidate - extract everything

Paragraph 2 - FINANCIAL AND OPERATIONAL IMPACT:
- ROI achieved (not the target from Section 2!)
- Cost savings with specific dollar amounts
- Efficiency gains and operational improvements
- Any additional benefits mentioned
- Extract ALL details from responses

Paragraph 3 - CLIENT TESTIMONIAL:
- Check Section 5 for client testimonial quote
- IF quote provided in Section 5: Copy word-for-word with attribution
- IF no quote in Section 5: Write "[Client testimonial to be obtained]"
- Include approval status from Section 5

## SECTION 5: SUPPORTING INFORMATION

IMPORTANT: Section 5 contains critical supporting information that MUST be included:

1. CLIENT TESTIMONIAL:
   - Look for client testimonial/quote in Section 5 responses
   - If provided, include it in Section 4 Paragraph 3 above
   - Copy the quote EXACTLY as provided

2. FILE ATTACHMENTS METADATA:
   - Note what supporting documents were provided (pitch presentation, final analysis, etc.)
   - Add a note at the end: "Supporting documents attached: [list files mentioned in Section 5]"

3. OTHER SECTION 5 INFORMATION:
   - Extract ANY other relevant details from Section 5
   - Include approval status, sign-offs, or additional context
   - If important information is in Section 5, weave it into appropriate sections above

===== CRITICAL INSTRUCTIONS =====

1. SECTION 2 Q3 vs SECTION 4:
   - Section 2 Q3 = "Analysis business case TARGETS"
   - Section 4 = "ACTUAL RESULTS achieved"
   - NEVER confuse these or present targets as results
   - In Section 2 (Challenge), write: "The analysis proposal identified potential savings of..."
   - In Section 4 (Results), write: "The project achieved actual savings of..."

2. SECTION 3 METHODOLOGY:
   - This is the MOST IMPORTANT section for marketing
   - Extract EVERY detail about HOW work was done
   - Don't summarize MATs - detail each one comprehensively
   - Include specific tools, processes, systems mentioned
   - Be thorough - this shows Renoir's expertise

3. BE COMPREHENSIVE:
   - Don't skip or summarize information
   - If PM provided 5 MATs, describe all 5
   - If PM provided detailed methodology, include it all
   - Marketing will trim if needed - give them everything

4. FORMATTING:
   - Use ## for main sections (EXECUTIVE SUMMARY, THE CHALLENGE, etc.)
   - Use **bold** for emphasis
   - Use bullet points for lists
   - Use subheadings for each MAT
   - Make it easy to read and edit

===== TONE AND STYLE =====
- Professional but engaging
- Specific, not generic
- Achievement-focused
- Preserve PM's terminology
- Use active voice
- Be concrete with examples`
        },
        {
          role: 'user',
          content: context
        }
      ],
      temperature: 0.3,
      max_tokens: 6000  // Increased for comprehensive, detailed outputs
    })
  });

  if (!response.ok) {
    throw new Error('OpenAI API request failed');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function sendEmailViaResend(
  apiKey: string,
  marketingEmail: string,
  pmBossEmail: string | null,
  session: Session,
  draftContent: string,
  attachments: Array<{filename: string, content: string}>
): Promise<void> {
  // Build recipient list
  const recipients = [marketingEmail];
  if (pmBossEmail && pmBossEmail.trim()) {
    recipients.push(pmBossEmail.trim());
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      from: 'Case Study System <onboarding@resend.dev>',
      to: recipients,
      subject: `New Case Study Draft - ${session.client_name || 'Client'}`,
      html: `
        <h2>New Case Study Draft Submitted</h2>
        <p><strong>Consultant:</strong> ${session.consultant_name} (${session.consultant_email})</p>
        <p><strong>Client:</strong> ${session.client_name || 'Not specified'}</p>
        <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Attachments:</strong> ${attachments.length} file(s)</p>
        <hr>
        <div style="white-space: pre-wrap; font-family: Arial, sans-serif;">
          ${draftContent.replace(/\n/g, '<br>')}
        </div>
      `,
      attachments: attachments
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend API error: ${error}`);
  }
}

// ========================================
// MAIN APPLICATION PAGE
// ========================================

app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=0.5, maximum-scale=3.0, user-scalable=yes">
        <title>Renoir Case Study Interviewer</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script>
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  'renoir-green': '#6FB43F',
                  'renoir-dark': '#2D5C2E',
                  'renoir-light': '#A8D08D',
                }
              }
            }
          }
        </script>
        <style>
          .phase-badge {
            @apply inline-block px-3 py-1 rounded-full text-sm font-semibold;
          }
          .phase-active { @apply bg-renoir-green text-white; }
          .phase-complete { @apply bg-renoir-dark text-white; }
          .phase-pending { @apply bg-gray-300 text-gray-700; }
          .question-card {
            @apply bg-white rounded-lg shadow-md p-6 mb-4 border-l-4;
          }
          .question-incomplete { @apply border-yellow-500; }
          .question-complete { @apply border-renoir-green; }
          .fade-in {
            animation: fadeIn 0.3s ease-in;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          /* Responsive zoom handling and proper scaling */
          * {
            box-sizing: border-box;
          }
          
          html {
            width: 100%;
            height: 100%;
            overflow-x: hidden !important;
            font-size: 16px;
          }
          
          body {
            width: 100%;
            min-width: 320px;
            max-width: 100vw !important;
            overflow-x: hidden !important;
            margin: 0;
            padding: 0;
          }
          
          /* Force all child elements to respect viewport width */
          body * {
            max-width: 100%;
          }
          
          /* Container responsive behavior */
          .container {
            width: 100% !important;
            max-width: 1280px !important;
            margin: 0 auto !important;
            padding-left: 1rem !important;
            padding-right: 1rem !important;
            box-sizing: border-box !important;
          }
          
          /* Prevent overflow on all elements */
          img, video, iframe, table {
            max-width: 100% !important;
            height: auto;
          }
          
          /* Responsive text areas and inputs */
          textarea, input[type="text"], input[type="email"], input[type="password"] {
            max-width: 100% !important;
            word-wrap: break-word;
            box-sizing: border-box !important;
          }
          
          /* Make buttons responsive */
          button, a {
            max-width: 100%;
          }
          
          /* Responsive tables */
          .overflow-x-auto {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }
          
          /* Force all divs and sections to be contained */
          div, section, main, article, aside, header, footer {
            max-width: 100%;
            word-wrap: break-word;
            overflow-wrap: break-word;
          }
          
          /* Prevent text from causing overflow */
          p, h1, h2, h3, h4, h5, h6, span, label {
            word-wrap: break-word;
            overflow-wrap: break-word;
            hyphens: auto;
          }
          
          /* Fix for extreme zoom levels */
          @media (max-width: 640px) {
            .container {
              padding-left: 0.5rem !important;
              padding-right: 0.5rem !important;
            }
          }
          
          /* Mobile responsive adjustments */
          @media (max-width: 768px) {
            html {
              font-size: 14px;
            }
            
            .container {
              padding-left: 0.75rem;
              padding-right: 0.75rem;
            }
            
            /* Stack buttons vertically on mobile */
            .flex.gap-2 {
              flex-wrap: wrap;
            }
          }
          
          /* Tablet adjustments */
          @media (min-width: 768px) and (max-width: 1024px) {
            .container {
              max-width: 95%;
            }
          }
          
          /* Large screen adjustments */
          @media (min-width: 1280px) {
            .container {
              max-width: 1200px;
            }
          }
          
          /* Critical fix for extreme zoom levels (50% and below) */
          @supports (zoom: 0.5) {
            body {
              overflow-x: hidden !important;
            }
          }
          
          /* Override Tailwind max-width utilities at extreme zoom */
          .max-w-md, .max-w-lg, .max-w-xl, .max-w-2xl, 
          .max-w-3xl, .max-w-4xl, .max-w-5xl, .max-w-6xl {
            max-width: 100% !important;
          }
          
          /* Ensure rounded elements don't overflow */
          .rounded, .rounded-lg, .rounded-xl {
            overflow: hidden;
          }
          
          /* Fix flex containers at extreme zoom */
          .flex {
            flex-wrap: wrap;
            max-width: 100%;
          }
          
          /* Prevent padding from causing overflow */
          .p-8, .p-6, .p-4 {
            padding: min(2rem, 5vw) !important;
          }
        </style>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <div class="container mx-auto py-8" style="max-width: 100%; overflow-x: hidden;">
            <!-- Header -->
            <div class="bg-white rounded-lg shadow-lg p-8 mb-6 border-t-4 border-renoir-green">
                <div class="flex items-center justify-between mb-4">
                    <img src="/static/images/logo-green.png" alt="Renoir Consulting" class="h-12 md:h-16">
                </div>
                <h1 class="text-3xl md:text-4xl font-bold mb-2" style="color: #6FB43F;">
                    <i class="fas fa-clipboard-list mr-3"></i>
                    Renoir Case Study Interviewer
                </h1>
                <p class="text-gray-600 text-lg">
                    An intelligent AI-powered system to help consultants create comprehensive case studies through structured interviews.
                </p>
            </div>

            <!-- Main Content Area -->
            <div id="app">
                <!-- Loading state -->
                <div class="text-center py-12">
                    <i class="fas fa-spinner fa-spin text-4xl text-blue-600 mb-4"></i>
                    <p class="text-gray-600">Loading...</p>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <footer class="text-center py-6 mt-8">
            <p class="text-gray-500 text-sm">
                Copyright © 2025 Keith Symondson & Renoir / YCP. All rights reserved.
            </p>
        </footer>

        <!-- Developed with Claude Sonnet 4.5, running in GensparkAI -->

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

export default app;
