// Application State
let state = {
  user: null, // Current logged in user
  sessionId: null,
  session: null,
  currentPhase: 1,
  phases: [],
  responses: {},
  files: [],
  projects: [], // User's projects (PM) or all projects (Admin)
  countries: [], // Country list for dropdown
  industries: [], // Industry list for dropdown
  sectorsMap: {} // Cached sectors by industry
};

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Load phases configuration
    const phasesResponse = await axios.get('/api/phases');
    state.phases = phasesResponse.data.phases;

    // Load countries and industries data
    const countriesResponse = await axios.get('/api/countries');
    state.countries = countriesResponse.data.countries || [];
    
    const industriesResponse = await axios.get('/api/industries');
    state.industries = industriesResponse.data.industries || [];

    // Check if user is logged in
    const savedUser = localStorage.getItem('case_study_user');
    
    if (savedUser) {
      state.user = JSON.parse(savedUser);
      // Show dashboard based on role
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
    } else {
      // Show login screen
      showLoginScreen();
    }
    
    // OLD welcome screen code removed - now using login + dashboard flow
  } catch (error) {
    console.error('Initialization error:', error);
    showError('Failed to initialize application');
  }
});

// ========================================
// LOGIN AND AUTHENTICATION
// ========================================

// Show login screen
function showLoginScreen() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 fade-in border-t-4" style="border-color: #6FB43F;">
      <div class="text-center mb-6">
        <img src="/static/images/logo-green.png" alt="Renoir Consulting" class="h-16 mx-auto mb-4">
        <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
          Case Study Interviewer
        </h1>
        <p class="text-gray-600">Project Manager & Marketing Manager Login</p>
      </div>

      <!-- Login Form -->
      <div id="login-form">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
          <input 
            type="email" 
            id="login-email" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="your.email@example.com"
          >
        </div>
        
        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2">Password</label>
          <input 
            type="password" 
            id="login-password" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Enter your password"
            onkeypress="if(event.key === 'Enter') handleLogin()"
          >
        </div>

        <div id="login-error" class="mb-4"></div>

        <button 
          onclick="handleLogin()" 
          class="w-full text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          style="background-color: #6FB43F;"
          onmouseover="this.style.backgroundColor='#5da034'"
          onmouseout="this.style.backgroundColor='#6FB43F'"
        >
          <i class="fas fa-sign-in-alt mr-2"></i>
          Login
        </button>
      </div>

      <div class="mt-6 text-center">
        <p class="text-sm text-gray-600 mb-2">Don't have an account?</p>
        <button 
          onclick="showRegisterForm()" 
          class="text-sm font-semibold hover:underline"
          style="color: #6FB43F;"
        >
          Register as Project Manager
        </button>
      </div>

      <div class="mt-6 pt-6 border-t border-gray-200">
        <p class="text-xs text-gray-500 text-center">
          <i class="fas fa-info-circle mr-1"></i>
          Marketing Managers: Use your admin credentials
        </p>
      </div>
    </div>
  `;
}

// Show registration form
function showRegisterForm() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 fade-in border-t-4" style="border-color: #6FB43F;">
      <div class="text-center mb-6">
        <img src="/static/images/logo-green.png" alt="Renoir Consulting" class="h-16 mx-auto mb-4">
        <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
          Register Account
        </h1>
        <p class="text-gray-600">Project Manager Registration</p>
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 text-sm font-bold mb-2">Full Name</label>
        <input 
          type="text" 
          id="register-name" 
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          placeholder="John Smith"
        >
      </div>

      <div class="mb-4">
        <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
        <input 
          type="email" 
          id="register-email" 
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          placeholder="john.smith@example.com"
        >
      </div>
      
      <div class="mb-6">
        <label class="block text-gray-700 text-sm font-bold mb-2">Password</label>
        <input 
          type="password" 
          id="register-password" 
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          placeholder="Create a password"
        >
      </div>

      <div id="register-error" class="mb-4"></div>

      <button 
        onclick="handleRegister()" 
        class="w-full text-white font-bold py-3 px-6 rounded-lg transition duration-200 mb-3"
        style="background-color: #6FB43F;"
        onmouseover="this.style.backgroundColor='#5da034'"
        onmouseout="this.style.backgroundColor='#6FB43F'"
      >
        <i class="fas fa-user-plus mr-2"></i>
        Register
      </button>

      <button 
        onclick="showLoginScreen()" 
        class="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg transition duration-200"
      >
        <i class="fas fa-arrow-left mr-2"></i>
        Back to Login
      </button>
    </div>
  `;
}

// Handle login
async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('login-error');

  if (!email || !password) {
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Please enter email and password</p>';
    return;
  }

  try {
    errorDiv.innerHTML = '<p class="text-blue-600 text-sm"><i class="fas fa-spinner fa-spin mr-1"></i>Logging in...</p>';
    
    const response = await axios.post('/api/auth/login', {
      email: email,
      password: password
    });

    if (response.data.success) {
      state.user = response.data.user;
      localStorage.setItem('case_study_user', JSON.stringify(state.user));
      
      // Show appropriate dashboard
      if (state.user.role === 'admin') {
        showAdminDashboard();
      } else {
        showPMDashboard();
      }
    }
  } catch (error) {
    console.error('Login error:', error);
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Invalid email or password</p>';
  }
}

// Handle registration
async function handleRegister() {
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const errorDiv = document.getElementById('register-error');

  if (!name || !email || !password) {
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Please fill in all fields</p>';
    return;
  }

  if (password.length < 6) {
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Password must be at least 6 characters</p>';
    return;
  }

  try {
    errorDiv.innerHTML = '<p class="text-blue-600 text-sm"><i class="fas fa-spinner fa-spin mr-1"></i>Creating account...</p>';
    
    const response = await axios.post('/api/auth/register', {
      name: name,
      email: email,
      password: password
    });

    if (response.data.success) {
      state.user = response.data.user;
      localStorage.setItem('case_study_user', JSON.stringify(state.user));
      showPMDashboard();
    }
  } catch (error) {
    console.error('Registration error:', error);
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>' + (error.response?.data?.error || 'Registration failed') + '</p>';
  }
}

// Logout
function logout() {
  state.user = null;
  state.projects = [];
  localStorage.removeItem('case_study_user');
  localStorage.removeItem('case_study_session_id');
  showLoginScreen();
}

// ========================================
// PM DASHBOARD
// ========================================

// Show PM dashboard
async function showPMDashboard() {
  try {
    showLoading('Loading your projects...');
    
    // Load PM's projects
    const response = await axios.get(`/api/projects/user/${state.user.id}`);
    state.projects = response.data.projects || [];

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4" style="border-color: #6FB43F;">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
                <i class="fas fa-briefcase mr-2"></i>
                My Case Studies
              </h1>
              <p class="text-gray-600">Welcome back, ${state.user.name}</p>
            </div>
            <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
              <i class="fas fa-sign-out-alt mr-1"></i> Logout
            </button>
          </div>
        </div>

        <!-- New Project Button -->
        <div class="mb-6">
          <button 
            onclick="showNewProjectModal()" 
            class="text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-lg"
            style="background-color: #6FB43F;"
            onmouseover="this.style.backgroundColor='#5da034'"
            onmouseout="this.style.backgroundColor='#6FB43F'"
          >
            <i class="fas fa-plus mr-2"></i>
            New Case Study Project
          </button>
        </div>

        <!-- Projects List -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-folder-open mr-2"></i>
            Your Projects
          </h2>
          
          ${state.projects.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-folder-open text-6xl mb-4 opacity-20"></i>
              <p class="text-lg mb-2">No projects yet</p>
              <p class="text-sm">Click "New Case Study Project" to get started</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Project Name</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Client</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Progress</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Updated</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  ${state.projects.map(project => `
                    <tr class="hover:bg-gray-50">
                      <td class="px-4 py-4 text-sm font-medium text-gray-900">${project.project_name}</td>
                      <td class="px-4 py-4 text-sm text-gray-600">${project.client_name || 'Not specified'}</td>
                      <td class="px-4 py-4 text-sm">
                        <div class="flex items-center">
                          <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                            <div class="bg-green-600 h-2 rounded-full" style="width: ${project.progress_percentage}%"></div>
                          </div>
                          <span class="text-gray-600">${project.progress_percentage}%</span>
                        </div>
                      </td>
                      <td class="px-4 py-4 text-sm">
                        ${getStatusBadge(project.status)}
                      </td>
                      <td class="px-4 py-4 text-sm text-gray-600">${formatDate(project.updated_at)}</td>
                      <td class="px-4 py-4 text-sm">
                        <button 
                          onclick="resumeProject('${project.session_id}')"
                          class="text-white font-bold py-2 px-4 rounded transition duration-200"
                          style="background-color: #6FB43F;"
                          onmouseover="this.style.backgroundColor='#5da034'"
                          onmouseout="this.style.backgroundColor='#6FB43F'"
                        >
                          <i class="fas fa-edit mr-1"></i>
                          ${project.status === 'submitted' ? 'View' : 'Resume'}
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading PM dashboard:', error);
    showError('Failed to load projects');
  }
}

// Show welcome screen
function showWelcomeScreen() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="bg-white rounded-lg shadow-lg p-8 fade-in border-t-4" style="border-color: #6FB43F;">
      <h2 class="text-3xl font-bold mb-4" style="color: #6FB43F;">
        <i class="fas fa-rocket mr-2"></i>
        Welcome to the Renoir Case Study Interviewer
      </h2>
      <p class="text-gray-600 mb-6 text-lg">
        This system will guide you through a structured interview process to gather all the information needed to create a comprehensive case study. 
        The AI-powered assistant will ensure you provide the right level of detail and specificity.
      </p>
      
      <div class="border-l-4 p-4 mb-6" style="background-color: #f0f7ed; border-color: #6FB43F;">
        <p class="font-semibold mb-2" style="color: #2D5C2E;">
          <i class="fas fa-info-circle mr-2"></i>
          What to expect:
        </p>
        <ul class="space-y-2 ml-6" style="color: #2D5C2E;">
          <li><i class="fas fa-check-circle mr-2"></i>7 comprehensive phases covering all aspects of your project</li>
          <li><i class="fas fa-check-circle mr-2"></i>AI validation to ensure quality and completeness</li>
          <li><i class="fas fa-check-circle mr-2"></i>Ability to upload supporting documents</li>
          <li><i class="fas fa-check-circle mr-2"></i>Save progress and return anytime</li>
          <li><i class="fas fa-check-circle mr-2"></i>Automatic draft generation based on your inputs</li>
        </ul>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-gray-700 font-semibold mb-2">Your Name *</label>
          <input 
            type="text" 
            id="consultant_name" 
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., John Smith"
          >
        </div>
        <div>
          <label class="block text-gray-700 font-semibold mb-2">Your Email *</label>
          <input 
            type="email" 
            id="consultant_email" 
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., john.smith@renoir.com"
          >
        </div>
        <button 
          onclick="startNewSession()" 
          class="w-full text-white font-bold py-4 px-6 rounded-lg transition duration-200 text-lg shadow-lg"
          style="background-color: #6FB43F;"
          onmouseover="this.style.backgroundColor='#5da034'"
          onmouseout="this.style.backgroundColor='#6FB43F'"
        >
          <i class="fas fa-play-circle mr-2"></i>
          Start New Interview
        </button>
      </div>
    </div>
  `;
}

// Start new session
async function startNewSession() {
  const name = document.getElementById('consultant_name').value.trim();
  const email = document.getElementById('consultant_email').value.trim();

  if (!name || !email) {
    showError('Please enter your name and email');
    return;
  }

  if (!email.includes('@')) {
    showError('Please enter a valid email address');
    return;
  }

  try {
    showLoading();
    const response = await axios.post('/api/session/create', {
      consultant_name: name,
      consultant_email: email
    });

    if (response.data.success) {
      state.sessionId = response.data.session_id;
      localStorage.setItem('case_study_session_id', state.sessionId);
      await loadSession(state.sessionId);
    }
  } catch (error) {
    console.error('Error creating session:', error);
    showError('Failed to create session. Please try again.');
  }
}

// Load existing session
async function loadSession(sessionId) {
  try {
    showLoading();
    
    // Load session details
    const sessionResponse = await axios.get(`/api/session/${sessionId}`);
    state.session = sessionResponse.data.session;
    state.sessionId = sessionId;
    state.currentPhase = state.session.current_phase;

    // Load responses
    const responsesResponse = await axios.get(`/api/session/${sessionId}/responses`);
    state.responses = {};
    responsesResponse.data.responses.forEach(r => {
      state.responses[r.question_id] = r;
    });

    // Load files
    const filesResponse = await axios.get(`/api/session/${sessionId}/files`);
    state.files = filesResponse.data.files;

    // Show appropriate screen based on status
    if (state.session.status === 'draft_ready' || state.session.status === 'submitted') {
      showDraftScreen();
    } else {
      showInterviewScreen();
    }
  } catch (error) {
    console.error('Error loading session:', error);
    throw error;
  }
}

// Get questions for a phase with dynamic MAT injection for Section 3
function getQuestionsForPhase(phaseData) {
  // If not Section 3, return questions as-is
  if (phaseData.id !== 3) {
    return phaseData.questions;
  }
  
  // For Section 3, check if we have a MAT count
  const matCountResponse = state.responses['mat_count'];
  const matCount = matCountResponse?.answer ? parseInt(matCountResponse.answer) : 0;
  
  // Find the position to inject MAT questions (after mat_structure)
  const questions = [...phaseData.questions];
  const matStructureIndex = questions.findIndex(q => q.id === 'mat_structure');
  
  if (matStructureIndex === -1 || matCount === 0) {
    return questions;
  }
  
  // Generate dynamic MAT questions
  const matQuestions = [];
  for (let i = 1; i <= matCount; i++) {
    matQuestions.push({
      id: `mat_${i}_solution`,
      text: `MAT ${i}: What was their specific problem? What methodology/tool did you implement? And what was the key KPI/result?`,
      placeholder: `e.g., Problem: Poor production scheduling causing 25% downtime. Tool: Visual scheduling board + daily MAT meetings. Result: Downtime reduced to 8% (17% improvement)...`,
      type: 'textarea',
      required: i <= 2, // First 2 MATs are required, rest optional
      validationRules: {
        minLength: 50,
        aiValidation: true,
        aiValidationPrompt: `Does the PM mention problem, solution/tool, and result for MAT ${i}? Accept ANY answer covering these topics. Ignore spelling, grammar, bullet points, numbering, or formatting completely. Focus ONLY on substance.`
      }
    });
  }
  
  // Insert MAT questions after mat_structure
  questions.splice(matStructureIndex + 1, 0, ...matQuestions);
  
  return questions;
}

// ========================================
// ADMIN DASHBOARD
// ========================================

// Show admin dashboard
async function showAdminDashboard() {
  try {
    showLoading('Loading all projects...');
    
    // Load all projects
    const response = await axios.get('/api/projects/all');
    state.projects = response.data.projects || [];

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4" style="border-color: #6FB43F;">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
                <i class="fas fa-user-shield mr-2"></i>
                Administrator Dashboard
              </h1>
              <p class="text-gray-600">All Case Studies Overview</p>
            </div>
            <div class="flex gap-2">
              <button 
                onclick="showNewProjectModal()" 
                class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-plus-circle mr-2"></i>
                Start New Case Study
              </button>
              <button 
                onclick="showAdminPanel()" 
                class="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-users-cog mr-2"></i>
                User Management
              </button>
              <button 
                onclick="showAdminSettings()" 
                class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-cog mr-2"></i>
                Settings
              </button>
              <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
                <i class="fas fa-sign-out-alt mr-1"></i> Logout
              </button>
            </div>
          </div>
        </div>

        <!-- Stats Overview -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Total Projects</div>
            <div class="text-3xl font-bold" style="color: #6FB43F;">${state.projects.length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">In Progress</div>
            <div class="text-3xl font-bold text-blue-600">${state.projects.filter(p => p.status === 'in_progress').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Draft Ready</div>
            <div class="text-3xl font-bold text-yellow-600">${state.projects.filter(p => p.status === 'draft_ready').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Submitted</div>
            <div class="text-3xl font-bold text-green-600">${state.projects.filter(p => p.status === 'submitted').length}</div>
          </div>
        </div>

        <!-- Projects List -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-list mr-2"></i>
            All Case Studies
          </h2>
          
          ${state.projects.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-folder-open text-6xl mb-4 opacity-20"></i>
              <p class="text-lg">No projects yet</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">PM Name</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Project Name</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Client</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Progress</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Section</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Updated</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  ${state.projects.map(project => `
                    <tr class="hover:bg-gray-50">
                      <td class="px-4 py-4 text-sm text-gray-900">${project.pm_name || 'N/A'}</td>
                      <td class="px-4 py-4 text-sm font-medium text-gray-900">${project.project_name}</td>
                      <td class="px-4 py-4 text-sm text-gray-600">${project.client_name || 'Not specified'}</td>
                      <td class="px-4 py-4 text-sm">
                        <div class="flex items-center">
                          <div class="w-20 bg-gray-200 rounded-full h-2 mr-2">
                            <div class="bg-green-600 h-2 rounded-full" style="width: ${project.progress_percentage}%"></div>
                          </div>
                          <span class="text-xs text-gray-600">${project.progress_percentage}%</span>
                        </div>
                      </td>
                      <td class="px-4 py-4 text-sm text-gray-600">Section ${project.current_section || 1}</td>
                      <td class="px-4 py-4 text-sm">
                        ${getStatusBadge(project.status)}
                      </td>
                      <td class="px-4 py-4 text-sm text-gray-600">${formatDate(project.updated_at)}</td>
                      <td class="px-4 py-4 text-sm">
                        <button 
                          onclick="viewProject('${project.session_id}')"
                          class="text-blue-600 hover:text-blue-800 font-bold"
                        >
                          <i class="fas fa-eye mr-1"></i>
                          View
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading admin dashboard:', error);
    showError('Failed to load projects');
  }
}

// ========================================
// OPERATIONS MANAGER DASHBOARD
// ========================================

async function showOMDashboard() {
  try {
    showLoading('Loading your team\'s projects...');
    
    const response = await axios.get(`/api/projects/om/${state.user.id}`);
    state.projects = response.data.projects || [];

    const assignmentsResponse = await axios.get(`/api/admin/om-assignments/${state.user.id}`);
    const assignments = assignmentsResponse.data.assignments || [];

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4" style="border-color: #6FB43F;">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
                <i class="fas fa-users-cog mr-2"></i>
                Operations Manager Dashboard
              </h1>
              <p class="text-gray-600">Your Team's Case Studies</p>
            </div>
            <div class="flex gap-2">
              <button 
                onclick="showNewProjectModal()" 
                class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-plus-circle mr-2"></i>
                Start New Case Study
              </button>
              <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
                <i class="fas fa-sign-out-alt mr-1"></i> Logout
              </button>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-users mr-2"></i>
            Your Team (${assignments.length} PMs)
          </h2>
          ${assignments.length === 0 ? `
            <p class="text-gray-500 text-center py-6">No PMs assigned yet. Contact administrator.</p>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${assignments.map(a => `
                <div class="border rounded-lg p-4 hover:shadow-md transition">
                  <div class="font-semibold text-gray-800">${a.pm_name}</div>
                  <div class="text-sm text-gray-600">${a.pm_email}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Total Projects</div>
            <div class="text-3xl font-bold" style="color: #6FB43F;">${state.projects.length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">In Progress</div>
            <div class="text-3xl font-bold text-blue-600">${state.projects.filter(p => p.status === 'in_progress').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Draft Ready</div>
            <div class="text-3xl font-bold text-yellow-600">${state.projects.filter(p => p.status === 'draft_ready').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Submitted</div>
            <div class="text-3xl font-bold text-green-600">${state.projects.filter(p => p.status === 'submitted').length}</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-list mr-2"></i>
            Team Case Studies
          </h2>
          
          ${state.projects.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-folder-open text-6xl mb-4 opacity-20"></i>
              <p class="text-lg">No projects yet</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">PM</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Project</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Client</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Progress</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.projects.map(project => `
                    <tr class="border-t hover:bg-gray-50">
                      <td class="px-4 py-3 text-sm">${project.pm_name || 'Unknown'}</td>
                      <td class="px-4 py-3 text-sm font-medium">${project.project_name}</td>
                      <td class="px-4 py-3 text-sm">${project.client_name || 'Not specified'}</td>
                      <td class="px-4 py-3 text-sm">
                        <div class="flex items-center">
                          <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                            <div class="h-2 rounded-full" style="width: ${project.progress_percentage}%; background-color: #6FB43F;"></div>
                          </div>
                          <span class="text-xs">${project.progress_percentage}%</span>
                        </div>
                      </td>
                      <td class="px-4 py-3 text-sm">
                        <span class="px-2 py-1 rounded-full text-xs font-semibold ${
                          project.status === 'submitted' ? 'bg-green-100 text-green-800' :
                          project.status === 'draft_ready' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }">
                          ${project.status === 'submitted' ? '✓ Submitted' :
                            project.status === 'draft_ready' ? 'Draft Ready' :
                            'In Progress'}
                        </span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading OM dashboard:', error);
    showError('Failed to load dashboard');
  }
}

// ========================================
// MARKETING MANAGER DASHBOARD
// ========================================

async function showMarketingDashboard() {
  try {
    showLoading('Loading all projects...');
    
    const response = await axios.get('/api/projects/all');
    state.projects = response.data.projects || [];

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4" style="border-color: #6FB43F;">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
                <i class="fas fa-chart-line mr-2"></i>
                Marketing Manager Dashboard
              </h1>
              <p class="text-gray-600">All Case Studies Overview</p>
            </div>
            <div class="flex gap-2">
              <button 
                onclick="showNewProjectModal()" 
                class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-plus-circle mr-2"></i>
                Start New Case Study
              </button>
              <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
                <i class="fas fa-sign-out-alt mr-1"></i> Logout
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Total Projects</div>
            <div class="text-3xl font-bold" style="color: #6FB43F;">${state.projects.length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">In Progress</div>
            <div class="text-3xl font-bold text-blue-600">${state.projects.filter(p => p.status === 'in_progress').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Draft Ready</div>
            <div class="text-3xl font-bold text-yellow-600">${state.projects.filter(p => p.status === 'draft_ready').length}</div>
          </div>
          <div class="bg-white rounded-lg shadow p-6">
            <div class="text-gray-600 text-sm mb-1">Submitted</div>
            <div class="text-3xl font-bold text-green-600">${state.projects.filter(p => p.status === 'submitted').length}</div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-list mr-2"></i>
            All Case Studies
          </h2>
          
          ${state.projects.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-folder-open text-6xl mb-4 opacity-20"></i>
              <p class="text-lg">No projects yet</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">PM</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Project</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Client</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Progress</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.projects.map(project => `
                    <tr class="border-t hover:bg-gray-50">
                      <td class="px-4 py-3 text-sm">${project.pm_name || 'Unknown'}</td>
                      <td class="px-4 py-3 text-sm font-medium">${project.project_name}</td>
                      <td class="px-4 py-3 text-sm">${project.client_name || 'Not specified'}</td>
                      <td class="px-4 py-3 text-sm">
                        <div class="flex items-center">
                          <div class="w-24 bg-gray-200 rounded-full h-2 mr-2">
                            <div class="h-2 rounded-full" style="width: ${project.progress_percentage}%; background-color: #6FB43F;"></div>
                          </div>
                          <span class="text-xs">${project.progress_percentage}%</span>
                        </div>
                      </td>
                      <td class="px-4 py-3 text-sm">
                        <span class="px-2 py-1 rounded-full text-xs font-semibold ${
                          project.status === 'submitted' ? 'bg-green-100 text-green-800' :
                          project.status === 'draft_ready' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }">
                          ${project.status === 'submitted' ? '✓ Submitted' :
                            project.status === 'draft_ready' ? 'Draft Ready' :
                            'In Progress'}
                        </span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading marketing dashboard:', error);
    showError('Failed to load dashboard');
  }
}

// ========================================
// ADMIN PANEL - USER MANAGEMENT
// ========================================

// Show admin panel for user management
async function showAdminPanel() {
  try {
    showLoading('Loading user management panel...');
    
    // Load all users
    const usersResponse = await axios.get('/api/admin/users');
    const users = usersResponse.data.users || [];
    
    // Load PM-OM assignments
    const assignmentsResponse = await axios.get('/api/admin/pm-assignments');
    const assignments = assignmentsResponse.data.assignments || [];
    
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4 border-purple-600">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2 text-purple-600">
                <i class="fas fa-users-cog mr-2"></i>
                User Management
              </h1>
              <p class="text-gray-600">Manage users and assign PMs to Operations Managers</p>
            </div>
            <div class="flex gap-2">
              <button 
                onclick="showAdminDashboard()" 
                class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-arrow-left mr-2"></i>
                Back to Dashboard
              </button>
              <button 
                onclick="showAdminSettings()" 
                class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-cog mr-2"></i>
                Settings
              </button>
              <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
                <i class="fas fa-sign-out-alt mr-1"></i> Logout
              </button>
            </div>
          </div>
        </div>

        <!-- Create New User Section -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-user-plus mr-2"></i>
            Create New User
          </h2>
          
          <form id="create-user-form" onsubmit="createUser(event)" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Email *</label>
              <input 
                type="email" 
                id="new-user-email" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="user@example.com"
              >
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Name *</label>
              <input 
                type="text" 
                id="new-user-name" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="John Doe"
              >
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Password *</label>
              <input 
                type="password" 
                id="new-user-password" 
                required
                minlength="6"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Min 6 characters"
              >
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Role *</label>
              <select 
                id="new-user-role" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="pm">Project Manager</option>
                <option value="operations_manager">Operations Manager</option>
                <option value="marketing_manager">Marketing Manager</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div class="flex items-end">
              <button 
                type="submit"
                class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-plus mr-2"></i>
                Create User
              </button>
            </div>
          </form>
        </div>

        <!-- PM to OM Assignment Section -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-link mr-2"></i>
            Assign PM to Operations Manager
          </h2>
          
          <form id="assign-pm-form" onsubmit="assignPMToOM(event)" class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Select PM *</label>
              <select 
                id="assign-pm-id" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Choose a Project Manager...</option>
                ${users.filter(u => u.role === 'pm').map(u => `
                  <option value="${u.id}">${u.name} (${u.email})</option>
                `).join('')}
              </select>
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2">Select OM *</label>
              <select 
                id="assign-om-id" 
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Choose an Operations Manager...</option>
                ${users.filter(u => u.role === 'operations_manager').map(u => `
                  <option value="${u.id}">${u.name} (${u.email})</option>
                `).join('')}
              </select>
            </div>
            <div class="flex items-end">
              <button 
                type="submit"
                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-link mr-2"></i>
                Assign PM
              </button>
            </div>
          </form>

          <!-- Current Assignments -->
          ${assignments.length > 0 ? `
            <div class="mt-6">
              <h3 class="text-lg font-semibold mb-3 text-gray-700">Current PM Assignments</h3>
              <div class="overflow-x-auto">
                <table class="w-full text-sm">
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">PM Name</th>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">PM Email</th>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">Operations Manager</th>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">OM Email</th>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">Assigned Date</th>
                      <th class="px-4 py-2 text-left font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200">
                    ${assignments.map(a => `
                      <tr class="hover:bg-gray-50">
                        <td class="px-4 py-2">${a.pm_name}</td>
                        <td class="px-4 py-2 text-gray-600">${a.pm_email}</td>
                        <td class="px-4 py-2">${a.om_name}</td>
                        <td class="px-4 py-2 text-gray-600">${a.om_email}</td>
                        <td class="px-4 py-2 text-gray-600">${formatDate(a.assigned_at)}</td>
                        <td class="px-4 py-2">
                          <button 
                            onclick="removeOMAssignment(${a.pm_user_id}, ${a.om_user_id})"
                            class="text-red-600 hover:text-red-800 font-bold"
                          >
                            <i class="fas fa-unlink mr-1"></i>
                            Remove
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- All Users Table -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-users mr-2"></i>
            All Users (${users.length})
          </h2>
          
          ${users.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-users text-6xl mb-4 opacity-20"></i>
              <p class="text-lg">No users yet</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Role</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Created</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Login</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  ${users.map(user => `
                    <tr class="hover:bg-gray-50">
                      <td class="px-4 py-4 text-sm font-medium text-gray-900">${user.name}</td>
                      <td class="px-4 py-4 text-sm text-gray-600">${user.email}</td>
                      <td class="px-4 py-4 text-sm">
                        ${getRoleBadge(user.role)}
                      </td>
                      <td class="px-4 py-4 text-sm text-gray-600">${formatDate(user.created_at)}</td>
                      <td class="px-4 py-4 text-sm text-gray-600">${user.last_login ? formatDate(user.last_login) : 'Never'}</td>
                      <td class="px-4 py-4 text-sm">
                        <div class="flex gap-2">
                          <button 
                            onclick="showChangePasswordModal(${user.id}, '${user.name.replace(/'/g, "\\'")}' )"
                            class="text-blue-600 hover:text-blue-800 font-bold"
                            title="Change Password"
                          >
                            <i class="fas fa-key mr-1"></i>
                            Password
                          </button>
                          ${user.id !== state.user.id ? `
                            <button 
                              onclick="showDeleteUserModal(${user.id}, '${user.name.replace(/'/g, "\\'")}')"
                              class="text-red-600 hover:text-red-800 font-bold"
                              title="Delete User"
                            >
                              <i class="fas fa-trash mr-1"></i>
                              Delete
                            </button>
                          ` : '<span class="text-gray-400 text-xs">(You)</span>'}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading admin panel:', error);
    showError('Failed to load user management panel');
  }
}

// Create new user
async function createUser(event) {
  event.preventDefault();
  
  const email = document.getElementById('new-user-email').value.trim();
  const name = document.getElementById('new-user-name').value.trim();
  const password = document.getElementById('new-user-password').value;
  const role = document.getElementById('new-user-role').value;
  
  if (!email || !name || !password || !role) {
    showError('All fields are required');
    return;
  }
  
  if (password.length < 6) {
    showError('Password must be at least 6 characters');
    return;
  }
  
  try {
    showLoading('Creating user...');
    
    const response = await axios.post('/api/admin/users/create', {
      email,
      name,
      password,
      role
    });
    
    if (response.data.success) {
      showSuccess(`User "${name}" created successfully!`);
      // Reload admin panel to show new user
      setTimeout(() => showAdminPanel(), 1500);
    } else {
      showError(response.data.message || 'Failed to create user');
    }
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.response?.data?.message) {
      showError(error.response.data.message);
    } else {
      showError('Failed to create user. Please try again.');
    }
  }
}

// Show change password modal
function showChangePasswordModal(userId, userName) {
  const app = document.getElementById('app');
  const modalHTML = `
    <div id="password-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="if(event.target.id === 'password-modal') closePasswordModal()">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4" onclick="event.stopPropagation()">
        <h2 class="text-2xl font-bold mb-4 text-purple-600">
          <i class="fas fa-key mr-2"></i>
          Change Password
        </h2>
        
        <p class="text-gray-600 mb-6">Changing password for: <strong>${userName}</strong></p>
        
        <form id="change-password-form" onsubmit="changeUserPassword(event, ${userId})">
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-bold mb-2">New Password *</label>
            <input 
              type="password" 
              id="new-password-input" 
              required
              minlength="6"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              placeholder="Minimum 6 characters"
            >
            <p class="text-xs text-gray-500 mt-1">Minimum 6 characters required</p>
          </div>

          <div class="flex gap-3">
            <button 
              type="button"
              onclick="closePasswordModal()"
              class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-lg transition"
            >
              Cancel
            </button>
            <button 
              type="submit"
              class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              <i class="fas fa-check mr-2"></i>
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  app.insertAdjacentHTML('beforeend', modalHTML);
  document.getElementById('new-password-input').focus();
}

// Close password modal
function closePasswordModal() {
  const modal = document.getElementById('password-modal');
  if (modal) {
    modal.remove();
  }
}

// Change user password
async function changeUserPassword(event, userId) {
  event.preventDefault();
  
  const newPassword = document.getElementById('new-password-input').value;
  
  if (newPassword.length < 6) {
    showError('Password must be at least 6 characters');
    return;
  }
  
  try {
    showLoading('Updating password...');
    
    const response = await axios.post('/api/admin/users/change-password', {
      user_id: userId,
      new_password: newPassword
    });
    
    if (response.data.success) {
      closePasswordModal();
      showSuccess('Password updated successfully!');
      setTimeout(() => showAdminPanel(), 1500);
    } else {
      showError(response.data.message || 'Failed to update password');
    }
  } catch (error) {
    console.error('Error changing password:', error);
    // Check if it's an HTTP error with a response
    if (error.response?.data?.success === false) {
      showError(error.response.data.message);
    } else if (error.response?.data?.message) {
      showError(error.response.data.message);
    } else {
      showError('Failed to update password. Please try again.');
    }
  }
}

// Show delete user confirmation modal
function showDeleteUserModal(userId, userName) {
  const app = document.getElementById('app');
  const modalHTML = `
    <div id="delete-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="if(event.target.id === 'delete-modal') closeDeleteModal()">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4" onclick="event.stopPropagation()">
        <div class="text-center">
          <div class="text-red-600 text-6xl mb-4">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <h2 class="text-2xl font-bold mb-4 text-gray-800">
            Delete User?
          </h2>
          
          <p class="text-gray-600 mb-2">Are you sure you want to delete:</p>
          <p class="text-lg font-bold text-gray-900 mb-6">${userName}</p>
          
          <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 text-left">
            <p class="text-yellow-800 text-sm">
              <i class="fas fa-exclamation-circle mr-2"></i>
              <strong>Warning:</strong> This action cannot be undone. All projects and data associated with this user will be permanently deleted.
            </p>
          </div>

          <div class="flex gap-3">
            <button 
              onclick="closeDeleteModal()"
              class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-lg transition"
            >
              Cancel
            </button>
            <button 
              onclick="deleteUser(${userId})"
              class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              <i class="fas fa-trash mr-2"></i>
              Delete User
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  app.insertAdjacentHTML('beforeend', modalHTML);
}

// Close delete modal
function closeDeleteModal() {
  const modal = document.getElementById('delete-modal');
  if (modal) {
    modal.remove();
  }
}

// Delete user
async function deleteUser(userId) {
  try {
    showLoading('Deleting user...');
    closeDeleteModal();
    
    const response = await axios.post('/api/admin/users/delete', {
      user_id: userId
    });
    
    if (response.data.success) {
      showSuccess('User deleted successfully!');
      setTimeout(() => showAdminPanel(), 1500);
    } else {
      showError(response.data.message || 'Failed to delete user');
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    showError('Failed to delete user. Please try again.');
  }
}

// Assign PM to OM
async function assignPMToOM(event) {
  event.preventDefault();
  
  const pmId = parseInt(document.getElementById('assign-pm-id').value);
  const omId = parseInt(document.getElementById('assign-om-id').value);
  
  if (!pmId || !omId) {
    showError('Please select both PM and OM');
    return;
  }
  
  try {
    showLoading('Assigning PM to OM...');
    
    const response = await axios.post('/api/admin/assign-pm', {
      pm_user_id: pmId,
      om_user_id: omId,
      assigned_by: state.user.id
    });
    
    if (response.data.success) {
      showSuccess('PM assigned successfully!');
      setTimeout(() => showAdminPanel(), 1500);
    } else {
      showError(response.data.message || 'Failed to assign PM');
    }
  } catch (error) {
    console.error('Error assigning PM:', error);
    // Check if it's an HTTP error with a response
    if (error.response?.data?.success === false) {
      showError(error.response.data.message);
    } else if (error.response?.data?.message) {
      showError(error.response.data.message);
    } else {
      showError('Failed to assign PM. Please try again.');
    }
  }
}

// Remove OM assignment
async function removeOMAssignment(pmUserId, omUserId) {
  if (!confirm('Remove this PM-OM assignment?')) {
    return;
  }
  
  try {
    showLoading('Removing assignment...');
    
    const response = await axios.post('/api/admin/remove-assignment', {
      pm_user_id: pmUserId,
      om_user_id: omUserId
    });
    
    if (response.data.success) {
      showSuccess('Assignment removed successfully!');
      setTimeout(() => showAdminPanel(), 1500);
    } else {
      showError(response.data.message || 'Failed to remove assignment');
    }
  } catch (error) {
    console.error('Error removing assignment:', error);
    // Check if it's an HTTP error with a response
    if (error.response?.data?.success === false) {
      showError(error.response.data.message);
    } else if (error.response?.data?.message) {
      showError(error.response.data.message);
    } else {
      showError('Failed to remove assignment. Please try again.');
    }
  }
}

// Get role badge HTML
function getRoleBadge(role) {
  const badges = {
    'pm': '<span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Project Manager</span>',
    'operations_manager': '<span class="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">Operations Manager</span>',
    'marketing_manager': '<span class="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">Marketing Manager</span>',
    'admin': '<span class="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">Administrator</span>'
  };
  return badges[role] || '<span class="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">Unknown</span>';
}

// ========================================
// ADMIN SETTINGS
// ========================================

// Show admin settings panel
async function showAdminSettings() {
  try {
    showLoading('Loading settings...');
    
    // Load current marketing email setting
    const response = await axios.get('/api/settings/marketing_email');
    const currentEmail = response.data.setting?.value || 'marketing@renoirgroup.com';
    
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4 border-blue-600">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2 text-blue-600">
                <i class="fas fa-cog mr-2"></i>
                System Settings
              </h1>
              <p class="text-gray-600">Configure application settings</p>
            </div>
            <div class="flex gap-2">
              <button 
                onclick="showAdminDashboard()" 
                class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                <i class="fas fa-arrow-left mr-2"></i>
                Back to Dashboard
              </button>
              <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
                <i class="fas fa-sign-out-alt mr-1"></i> Logout
              </button>
            </div>
          </div>
        </div>

        <!-- Settings Form -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-6 text-gray-800">
            <i class="fas fa-envelope mr-2"></i>
            Email Configuration
          </h2>
          
          <form onsubmit="updateMarketingEmail(event)" class="max-w-2xl">
            <div class="mb-6">
              <label class="block text-gray-700 text-sm font-bold mb-2" for="marketing-email">
                Marketing Team Email Address
                <span class="text-red-500">*</span>
              </label>
              <p class="text-gray-600 text-sm mb-3">
                This email address will receive all case study drafts and uploaded files when PMs submit their projects.
              </p>
              <input 
                type="email" 
                id="marketing-email" 
                value="${currentEmail}"
                class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="marketing@renoirgroup.com"
                required
              />
            </div>
            
            <div class="flex items-center gap-4">
              <button 
                type="submit" 
                class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                <i class="fas fa-save mr-2"></i>
                Save Settings
              </button>
              <button 
                type="button"
                onclick="showAdminDashboard()" 
                class="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-6 rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </form>
          
          <div id="settings-status" class="mt-6"></div>
        </div>

        <!-- Additional Settings Sections (Future) -->
        <div class="bg-white rounded-lg shadow-lg p-6 mt-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-info-circle mr-2"></i>
            System Information
          </h2>
          <div class="text-gray-600 text-sm space-y-2">
            <p><strong>Platform:</strong> Cloudflare Pages</p>
            <p><strong>Database:</strong> Cloudflare D1</p>
            <p><strong>Storage:</strong> Cloudflare R2</p>
            <p><strong>Email Service:</strong> Resend API</p>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading settings:', error);
    showError('Failed to load settings');
  }
}

// Update marketing email setting
async function updateMarketingEmail(event) {
  event.preventDefault();
  
  const newEmail = document.getElementById('marketing-email').value.trim();
  
  if (!newEmail) {
    showError('Email address is required');
    return;
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newEmail)) {
    showError('Please enter a valid email address');
    return;
  }
  
  try {
    // Show inline loading state
    const statusDiv = document.getElementById('settings-status');
    statusDiv.innerHTML = `
      <div class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg">
        <i class="fas fa-spinner fa-spin mr-2"></i>
        Saving settings...
      </div>
    `;
    
    const response = await axios.post('/api/settings/update', {
      key: 'marketing_email',
      value: newEmail,
      user_id: state.user.id
    });
    
    if (response.data.success) {
      statusDiv.innerHTML = `
        <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
          <i class="fas fa-check-circle mr-2"></i>
          Settings saved successfully! Marketing email updated to: <strong>${newEmail}</strong>
        </div>
      `;
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        if (statusDiv) {
          statusDiv.innerHTML = '';
        }
      }, 5000);
    } else {
      statusDiv.innerHTML = `
        <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
          <i class="fas fa-exclamation-circle mr-2"></i>
          ${response.data.error || 'Failed to update settings'}
        </div>
      `;
    }
  } catch (error) {
    console.error('Error updating settings:', error);
    const statusDiv = document.getElementById('settings-status');
    let errorMessage = 'Failed to save settings. Please try again.';
    
    if (error.response?.status === 403) {
      errorMessage = 'Unauthorized. Only administrators can change settings.';
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    }
    
    statusDiv.innerHTML = `
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
        <i class="fas fa-exclamation-circle mr-2"></i>
        ${errorMessage}
      </div>
    `;
  }
}

// ========================================
// PROJECT MANAGEMENT
// ========================================

// Show new project modal
function showNewProjectModal() {
  const app = document.getElementById('app');
  app.innerHTML += `
    <div id="modal-overlay" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="if(event.target.id === 'modal-overlay') closeModal()">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4" onclick="event.stopPropagation()">
        <h2 class="text-2xl font-bold mb-4" style="color: #6FB43F;">
          <i class="fas fa-plus-circle mr-2"></i>
          New Case Study Project
        </h2>
        
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Project Name</label>
          <input 
            type="text" 
            id="new-project-name" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="e.g., Shell UK SOV Project 2024"
          >
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Your Name (Consultant)</label>
          <input 
            type="text" 
            id="new-consultant-name" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            value="${state.user.name}"
          >
        </div>

        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2">Your Email</label>
          <input 
            type="email" 
            id="new-consultant-email" 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            value="${state.user.email}"
          >
        </div>

        <div id="modal-error" class="mb-4"></div>

        <div class="flex gap-3">
          <button 
            onclick="createNewProject()" 
            class="flex-1 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            style="background-color: #6FB43F;"
            onmouseover="this.style.backgroundColor='#5da034'"
            onmouseout="this.style.backgroundColor='#6FB43F'"
          >
            <i class="fas fa-check mr-2"></i>
            Create Project
          </button>
          <button 
            onclick="closeModal()" 
            class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            <i class="fas fa-times mr-2"></i>
            Cancel
          </button>
        </div>
      </div>
    </div>
  `;
}

// Close modal
function closeModal() {
  const modal = document.getElementById('modal-overlay');
  if (modal) modal.remove();
}

// Create new project
async function createNewProject() {
  const projectName = document.getElementById('new-project-name').value.trim();
  const consultantName = document.getElementById('new-consultant-name').value.trim();
  const consultantEmail = document.getElementById('new-consultant-email').value.trim();
  const errorDiv = document.getElementById('modal-error');

  if (!projectName || !consultantName || !consultantEmail) {
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Please fill in all fields</p>';
    return;
  }

  try {
    errorDiv.innerHTML = '<p class="text-blue-600 text-sm"><i class="fas fa-spinner fa-spin mr-1"></i>Creating project...</p>';
    
    const response = await axios.post('/api/projects/create', {
      user_id: state.user.id,
      project_name: projectName,
      consultant_name: consultantName,
      consultant_email: consultantEmail
    });

    if (response.data.success) {
      closeModal();
      // Load the new project
      await loadSession(response.data.session_id);
    }
  } catch (error) {
    console.error('Error creating project:', error);
    errorDiv.innerHTML = '<p class="text-red-600 text-sm"><i class="fas fa-exclamation-circle mr-1"></i>Failed to create project</p>';
  }
}

// Resume project
async function resumeProject(sessionId) {
  try {
    await loadSession(sessionId);
  } catch (error) {
    console.error('Error resuming project:', error);
    showError('Failed to load project');
  }
}

// View project (admin, read-only)
async function viewProject(sessionId) {
  try {
    await loadSession(sessionId);
    // TODO: Add read-only mode for admin
  } catch (error) {
    console.error('Error viewing project:', error);
    showError('Failed to load project');
  }
}

// ========================================
// HELPER FUNCTIONS
// ========================================

// Get status badge HTML
function getStatusBadge(status) {
  const badges = {
    'in_progress': '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">In Progress</span>',
    'draft_ready': '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Draft Ready</span>',
    'submitted': '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Submitted</span>'
  };
  return badges[status] || '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Unknown</span>';
}

// Format date
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Show interview screen
function showInterviewScreen() {
  const app = document.getElementById('app');
  
  // Generate phase navigation
  let phaseNav = '<div class="flex flex-wrap gap-2 mb-6">';
  state.phases.forEach(phase => {
    const isActive = phase.id === state.currentPhase;
    const isComplete = phase.id < state.currentPhase;
    const badgeClass = isActive ? 'phase-active' : (isComplete ? 'phase-complete' : 'phase-pending');
    
    phaseNav += `
      <button 
        onclick="navigateToPhase(${phase.id})"
        class="phase-badge ${badgeClass}"
      >
        ${isComplete ? '<i class="fas fa-check mr-1"></i>' : ''}
        Section ${phase.id}
      </button>
    `;
  });
  phaseNav += '</div>';

  const currentPhaseData = state.phases[state.currentPhase - 1];
  
  // Get questions for current phase (with dynamic MAT injection for Section 3)
  let questionsList = getQuestionsForPhase(currentPhaseData);
  
  let questionsHtml = '';
  questionsList.forEach((question, index) => {
    const response = state.responses[question.id];
    const isComplete = response?.is_complete;
    const cardClass = isComplete ? 'question-complete' : 'question-incomplete';
    
    if (question.type === 'file') {
      questionsHtml += renderFileUploadQuestion(question, index);
    } else {
      questionsHtml += renderTextQuestion(question, index, response);
    }
  });

  app.innerHTML = `
    <div class="fade-in">
      <!-- Session Info -->
      <div class="bg-white rounded-lg shadow p-4 mb-4 flex justify-between items-center">
        <div>
          <p class="text-sm text-gray-600">Consultant: <span class="font-semibold">${state.session.consultant_name}</span></p>
          <p class="text-sm text-gray-600">Client: <span class="font-semibold">${state.session.client_name || 'Not specified yet'}</span></p>
        </div>
        <div class="flex gap-2">
          <button 
            onclick="saveAndExit()" 
            class="text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition"
            style="background-color: #6FB43F;"
          >
            <i class="fas fa-save mr-1"></i> Save & Exit
          </button>
          <button 
            onclick="if(confirm('Exit without saving current changes?')) { if(state.user && state.user.role === 'admin') { showAdminDashboard(); } else if(state.user) { showPMDashboard(); } else { showWelcomeScreen(); } }" 
            class="text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold transition"
          >
            <i class="fas fa-sign-out-alt mr-1"></i> Exit Without Saving
          </button>
        </div>
      </div>

      <!-- Phase Navigation -->
      ${phaseNav}

      <!-- Phase Header -->
      <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 mb-6 text-white">
        <h2 class="text-2xl font-bold mb-2">
          <i class="fas fa-clipboard-check mr-2"></i>
          ${currentPhaseData.title}
        </h2>
        <p class="text-blue-100">${currentPhaseData.description}</p>
      </div>

      <!-- Questions -->
      <div id="questions-container">
        ${questionsHtml}
      </div>

      <!-- Navigation Buttons -->
      <div class="flex justify-between mt-6">
        <button 
          onclick="previousPhase()" 
          ${state.currentPhase === 1 ? 'disabled' : ''}
          class="bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 disabled:cursor-not-allowed text-gray-800 font-bold py-3 px-6 rounded-lg transition duration-200"
        >
          <i class="fas fa-arrow-left mr-2"></i>
          Previous Section
        </button>
        
        ${state.currentPhase < 5 ? `
          <button 
            onclick="nextPhase()" 
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            Next Section
            <i class="fas fa-arrow-right ml-2"></i>
          </button>
        ` : `
          <button 
            onclick="generateDraft()" 
            class="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            <i class="fas fa-file-alt mr-2"></i>
            Generate Draft Case Study
          </button>
        `}
      </div>
    </div>
  `;
}

// Render text question
function renderTextQuestion(question, index, response) {
  const answer = response?.answer || '';
  const inputClass = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent';
  
  // Replace [Client Name] with actual client name
  const clientName = state.session.client_name || state.responses['client_legal_name']?.answer || '[Client Name]';
  const questionText = question.text.replace(/\[Client Name\]/g, clientName);
  const placeholderText = question.placeholder ? question.placeholder.replace(/\[Client Name\]/g, clientName) : '';
  
  // Determine input type
  let inputHtml = '';
  if (question.type === 'textarea') {
    inputHtml = `
      <textarea 
        id="${question.id}"
        rows="6"
        class="${inputClass}"
        placeholder="Type your answer here..."
      >${answer}</textarea>
    `;
  } else if (question.type === 'number') {
    const min = question.validationRules?.minValue || 1;
    const max = question.validationRules?.maxValue || 100;
    inputHtml = `
      <input 
        type="number"
        id="${question.id}"
        class="${inputClass}"
        min="${min}"
        max="${max}"
        placeholder="Enter a number"
        value="${answer}"
        onchange="handleMatCountChange()"
      >
    `;
  } else if (question.type === 'select') {
    // Determine options source
    let options = [];
    if (question.id === 'project_country') {
      options = state.countries;
    } else if (question.id === 'client_industry') {
      options = state.industries;
    } else {
      options = question.options || [];
    }
    
    inputHtml = `
      <select 
        id="${question.id}"
        class="${inputClass}"
        ${question.id === 'client_industry' ? 'onchange="handleIndustryChange()"' : ''}
      >
        <option value="">${question.placeholder || 'Select an option...'}</option>
        ${options.map(opt => `<option value="${opt}" ${answer === opt ? 'selected' : ''}>${opt}</option>`).join('')}
      </select>
    `;
  } else if (question.type === 'cascading-select') {
    // For cascading selects (like sector based on industry)
    const dependsOnValue = state.responses[question.dependsOn]?.answer || '';
    let options = [];
    
    if (question.id === 'client_sector' && dependsOnValue) {
      // Load sectors for selected industry
      options = state.sectorsMap[dependsOnValue] || [];
    }
    
    const disabled = !dependsOnValue ? 'disabled' : '';
    inputHtml = `
      <select 
        id="${question.id}"
        class="${inputClass}"
        ${disabled}
      >
        <option value="">${!dependsOnValue ? 'Select industry first...' : (question.placeholder || 'Select an option...')}</option>
        ${options.map(opt => `<option value="${opt}" ${answer === opt ? 'selected' : ''}>${opt}</option>`).join('')}
      </select>
    `;
  } else {
    inputHtml = `
      <input 
        type="text"
        id="${question.id}"
        class="${inputClass}"
        placeholder="Type your answer here..."
        value="${answer}"
      >
    `;
  }
  
  return `
    <div class="question-card ${response?.is_complete ? 'question-complete' : 'question-incomplete'}">
      <div class="flex justify-between items-start mb-3">
        <h3 class="text-lg font-semibold text-gray-800 flex-1">
          ${index + 1}. ${questionText}
          ${question.required ? '<span class="text-red-500 ml-1">*</span>' : ''}
        </h3>
        ${response?.is_complete ? '<i class="fas fa-check-circle text-green-500 text-xl"></i>' : ''}
      </div>
      
      ${placeholderText ? `<p class="text-sm text-gray-500 mb-3 italic">${placeholderText}</p>` : ''}
      
      ${inputHtml}
      
      <div id="validation-${question.id}" class="mt-3"></div>
      
      <div class="mt-4">
        <button 
          id="submit-${question.id}"
          data-question-id="${question.id}"
          data-phase="${state.currentPhase}"
          data-question-text="${question.text.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}"
          data-validation-rules='${JSON.stringify(question.validationRules).replace(/'/g, '&#39;')}'
          data-is-complete="${response?.is_complete ? 'true' : 'false'}"
          data-needs-ai="${question.validationRules.aiValidation}"
          onclick="handleValidateClick(this)"
          class="text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-lg"
          style="background-color: ${response?.is_complete ? '#2D5C2E' : (answer && !response?.is_complete ? '#DC2626' : '#3B82F6')};"
          onmouseover="this.style.backgroundColor='${response?.is_complete ? '#1f4020' : (answer && !response?.is_complete ? '#B91C1C' : '#2563EB')}'"
          onmouseout="this.style.backgroundColor='${response?.is_complete ? '#2D5C2E' : (answer && !response?.is_complete ? '#DC2626' : '#3B82F6')}'"
        >
          <i class="fas ${response?.is_complete ? 'fa-check-double' : 'fa-check-circle'} mr-2"></i>
          ${response?.is_complete ? 'Answer Validated ✓' : (question.validationRules.aiValidation ? 'Submit for AI Review' : 'Save Answer')}
        </button>
        <p class="text-sm ${response?.is_complete ? 'text-green-600' : 'text-gray-500'} mt-2 italic">
          <i class="fas ${response?.is_complete ? 'fa-check-circle' : 'fa-info-circle'} mr-1"></i>
          ${response?.is_complete ? 'Answer saved and validated' : (question.validationRules.aiValidation ? 'Your answer will be validated by AI' : 'Your answer will be saved automatically')}
        </p>
      </div>
    </div>
  `;
}

// Render file upload question
function renderFileUploadQuestion(question, index) {
  // Filter files by both phase AND question_id
  const sessionFiles = state.files.filter(f => 
    f.phase === state.currentPhase && f.question_id === question.id
  );
  
  let filesHtml = '';
  if (sessionFiles.length > 0) {
    filesHtml = '<div class="mt-4"><p class="font-semibold text-gray-700 mb-2">Uploaded files:</p><ul class="space-y-2">';
    sessionFiles.forEach(file => {
      filesHtml += `
        <li class="text-sm text-gray-600 flex items-center justify-between bg-gray-50 p-2 rounded">
          <span>
            <i class="fas fa-file mr-2 text-blue-600"></i>
            ${file.file_name} (${(file.file_size / 1024).toFixed(1)} KB)
          </span>
          <button 
            onclick="deleteFile(${file.id}, '${question.id}')" 
            class="text-red-600 hover:text-red-800 ml-4"
            title="Delete file"
          >
            <i class="fas fa-trash-alt"></i>
          </button>
        </li>
      `;
    });
    filesHtml += '</ul></div>';
  }
  
  // Show warning if required (warning only) and no files uploaded
  let warningHtml = '';
  if (question.required && question.warningOnly && sessionFiles.length === 0) {
    warningHtml = `
      <div class="mt-4 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
        <p class="text-yellow-800 text-sm">
          <i class="fas fa-exclamation-triangle mr-2"></i>
          <strong>Recommended:</strong> This document is highly recommended but not mandatory. You can still submit without it.
        </p>
      </div>
    `;
  }
  
  return `
    <div class="question-card question-complete">
      <h3 class="text-lg font-semibold text-gray-800 mb-3">
        ${index + 1}. ${question.text}
        ${question.required && question.warningOnly ? '<span class="text-yellow-600 text-sm ml-2">(Recommended)</span>' : ''}
        ${question.required && !question.warningOnly ? '<span class="text-red-600 text-sm ml-2">*</span>' : ''}
      </h3>
      
      <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
        <p class="text-gray-600 mb-4">Upload documents, images, Excel files, or PowerPoints</p>
        <input 
          type="file" 
          id="${question.id}"
          class="hidden"
          onchange="uploadFile('${question.id}', ${state.currentPhase})"
          multiple
        >
        <label 
          for="${question.id}"
          class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg cursor-pointer inline-block transition duration-200"
        >
          <i class="fas fa-file-upload mr-2"></i>
          Choose Files
        </label>
      </div>
      
      ${filesHtml}
      ${warningHtml}
      
      <div id="upload-status-${question.id}" class="mt-3"></div>
    </div>
  `;
}

// Save response
async function saveResponse(questionId, phase, questionText, validationRules) {
  const answer = document.getElementById(questionId).value.trim();
  const validationDiv = document.getElementById(`validation-${questionId}`);
  
  try {
    validationDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Saving...</p>';
    
    await axios.post('/api/response/save', {
      session_id: state.sessionId,
      phase: phase,
      question_id: questionId,
      question_text: questionText,
      answer: answer
    });

    // Update local state
    if (!state.responses[questionId]) {
      state.responses[questionId] = {};
    }
    state.responses[questionId].answer = answer;

    validationDiv.innerHTML = '<p class="text-green-600"><i class="fas fa-check-circle mr-2"></i>Saved successfully!</p>';
    setTimeout(() => validationDiv.innerHTML = '', 3000);
  } catch (error) {
    console.error('Error saving response:', error);
    validationDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Failed to save. Please try again.</p>';
  }
}

// Handle validate button click
function handleValidateClick(button) {
  try {
    const questionId = button.dataset.questionId;
    const phase = parseInt(button.dataset.phase);
    const questionText = button.dataset.questionText;
    const validationRules = JSON.parse(button.dataset.validationRules);
    const needsAI = button.dataset.needsAi === 'true';
    
    console.log('Validation triggered:', { questionId, needsAI, phase });
    
    if (needsAI) {
      // Complex question - needs AI validation
      validateAndComplete(questionId, phase, questionText, validationRules);
    } else {
      // Simple question - just save and mark complete
      saveAndCompleteSimple(questionId, phase, questionText, validationRules);
    }
  } catch (error) {
    console.error('Error in handleValidateClick:', error);
    const questionId = button.dataset.questionId;
    const validationDiv = document.getElementById(`validation-${questionId}`);
    if (validationDiv) {
      validationDiv.innerHTML = `<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Error: ${error.message}. Check browser console for details.</p>`;
    }
  }
}

// Save and complete simple (non-AI) questions
async function saveAndCompleteSimple(questionId, phase, questionText, validationRules) {
  const answer = document.getElementById(questionId).value.trim();
  const validationDiv = document.getElementById(`validation-${questionId}`);
  
  // Check if answer is empty
  if (!answer) {
    validationDiv.innerHTML = `
      <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded">
        <p class="text-red-800 font-semibold">
          <i class="fas fa-exclamation-circle mr-2"></i>
          Please provide an answer before saving.
        </p>
      </div>
    `;
    return;
  }
  
  // Check minimum length if specified
  if (validationRules.minLength && answer.length < validationRules.minLength) {
    validationDiv.innerHTML = `
      <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded">
        <p class="text-red-800 font-semibold">
          <i class="fas fa-exclamation-circle mr-2"></i>
          Please provide at least ${validationRules.minLength} characters. Current: ${answer.length}
        </p>
      </div>
    `;
    return;
  }
  
  try {
    validationDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Saving...</p>';
    
    // Save the response
    await axios.post('/api/response/save', {
      session_id: state.sessionId,
      phase: phase,
      question_id: questionId,
      question_text: questionText,
      answer: answer
    });

    // Mark as complete
    await axios.post('/api/response/complete', {
      session_id: state.sessionId,
      question_id: questionId
    });

    // Update local state
    if (!state.responses[questionId]) {
      state.responses[questionId] = {};
    }
    state.responses[questionId].is_complete = true;
    state.responses[questionId].answer = answer;

    // Update project progress in background
    axios.post('/api/projects/update-progress', {
      session_id: state.sessionId
    }).catch(err => console.error('Error updating progress:', err));

    validationDiv.innerHTML = `
      <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p class="text-green-800 font-semibold">
          <i class="fas fa-check-circle mr-2"></i>
          Answer saved successfully!
        </p>
      </div>
    `;

    // If this is Q1 (client_legal_name), trigger auto-research for Q4 (client_context)
    if (questionId === 'client_legal_name' && phase === 1) {
      triggerClientResearch(answer);
    }

    // Refresh the view to show completion
    setTimeout(() => showInterviewScreen(), 1000);
  } catch (error) {
    console.error('Error saving response:', error);
    validationDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Failed to save. Please try again.</p>';
  }
}

// Trigger client research for Q4 (client_context) after Q1 is completed
async function triggerClientResearch(clientName) {
  console.log('Triggering client research for:', clientName);
  
  // Wait longer for the screen to refresh (now Q2 and Q3 come before Q4)
  setTimeout(async () => {
    const clientContextTextarea = document.getElementById('client_context');
    const validationDiv = document.getElementById('validation-client_context');
    
    if (!clientContextTextarea) {
      console.log('client_context textarea not found yet - retrying...');
      // Retry after another second if not found
      setTimeout(async () => {
        const retryTextarea = document.getElementById('client_context');
        const retryValidationDiv = document.getElementById('validation-client_context');
        if (!retryTextarea) {
          console.log('client_context textarea still not found - giving up');
          return;
        }
        // Perform the research on retry
        await performClientResearch(clientName, retryTextarea, retryValidationDiv);
      }, 1000);
      return;
    }
    
    // Perform the research
    await performClientResearch(clientName, clientContextTextarea, validationDiv);
  }, 1500); // Increased wait time from 1200ms to 1500ms
}

// Separated research logic for reuse
async function performClientResearch(clientName, textarea, validationDiv) {
    
  // Show loading message
  if (validationDiv) {
    validationDiv.innerHTML = `
      <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded animate-pulse">
        <p class="text-blue-800 font-semibold">
          <i class="fas fa-search mr-2"></i>
          Researching "${clientName}" using AI... Please wait.
        </p>
      </div>
    `;
  }
  
  try {
    // Call the research API
    const response = await axios.post('/api/research/client', {
      client_name: clientName
    });
    
    if (response.data.success) {
      // Pre-populate the textarea with AI-generated info
      textarea.value = response.data.client_info;
      
      // Show success message with disclaimer
      if (validationDiv) {
        validationDiv.innerHTML = `
          <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <p class="text-green-800 font-semibold mb-2">
              <i class="fas fa-check-circle mr-2"></i>
              Client information found and pre-populated!
            </p>
            <p class="text-sm text-gray-600 italic">
              <i class="fas fa-info-circle mr-1"></i>
              ${response.data.disclaimer}
            </p>
          </div>
        `;
      }
    }
  } catch (error) {
    console.error('Error researching client:', error);
    if (validationDiv) {
      validationDiv.innerHTML = `
        <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p class="text-yellow-800 font-semibold">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            Could not automatically find client information.
          </p>
          <p class="text-sm text-gray-600 mt-1">
            Please manually enter the client background information.
          </p>
        </div>
      `;
    }
  }
}

// Handle industry change for cascading sector dropdown
async function handleIndustryChange() {
  const industrySelect = document.getElementById('client_industry');
  const sectorSelect = document.getElementById('client_sector');
  
  if (!industrySelect || !sectorSelect) {
    console.error('Industry or sector select not found');
    return;
  }
  
  const selectedIndustry = industrySelect.value;
  
  if (!selectedIndustry) {
    // Reset sector dropdown if no industry selected
    sectorSelect.innerHTML = '<option value="">Select industry first...</option>';
    sectorSelect.disabled = true;
    return;
  }
  
  try {
    // Fetch sectors for the selected industry
    const response = await axios.get(`/api/sectors/${encodeURIComponent(selectedIndustry)}`);
    const sectors = response.data.sectors || [];
    
    // Cache sectors in state
    state.sectorsMap[selectedIndustry] = sectors;
    
    // Update sector dropdown
    sectorSelect.disabled = false;
    sectorSelect.innerHTML = `
      <option value="">Select sector...</option>
      ${sectors.map(sector => `<option value="${sector}">${sector}</option>`).join('')}
    `;
    
    // If there was a previously saved sector value, restore it
    const savedSector = state.responses['client_sector']?.answer;
    if (savedSector && sectors.includes(savedSector)) {
      sectorSelect.value = savedSector;
    }
  } catch (error) {
    console.error('Error fetching sectors:', error);
    sectorSelect.innerHTML = '<option value="">Error loading sectors</option>';
    sectorSelect.disabled = true;
  }
}

// Validate and complete response
async function validateAndComplete(questionId, phase, questionText, validationRules) {
  const answer = document.getElementById(questionId).value.trim();
  const validationDiv = document.getElementById(`validation-${questionId}`);
  
  try {
    validationDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Validating your answer...</p>';
    
    // First save the response
    await axios.post('/api/response/save', {
      session_id: state.sessionId,
      phase: phase,
      question_id: questionId,
      question_text: questionText,
      answer: answer
    });

    // Then validate
    const validationResponse = await axios.post('/api/response/validate', {
      question_id: questionId,
      question_text: questionText,
      answer: answer,
      validation_prompt: validationRules.aiValidationPrompt,
      validation_rules: validationRules
    });

    const result = validationResponse.data;
    
    if (result.isValid) {
      // Mark as complete
      await axios.post('/api/response/complete', {
        session_id: state.sessionId,
        question_id: questionId
      });

      // Update local state
      if (!state.responses[questionId]) {
        state.responses[questionId] = {};
      }
      state.responses[questionId].is_complete = true;
      state.responses[questionId].answer = answer;

      // Update project progress in background
      axios.post('/api/projects/update-progress', {
        session_id: state.sessionId
      }).catch(err => console.error('Error updating progress:', err));

      validationDiv.innerHTML = `
        <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
          <p class="text-green-800 font-semibold">
            <i class="fas fa-check-circle mr-2"></i>
            ${result.feedback}
          </p>
        </div>
      `;

      // Refresh the view to show completion
      setTimeout(() => showInterviewScreen(), 1000);
    } else {
      let suggestionsHtml = '';
      if (result.suggestions && result.suggestions.length > 0) {
        suggestionsHtml = '<ul class="mt-2 space-y-1">';
        result.suggestions.forEach(s => {
          suggestionsHtml += `<li class="text-sm"><i class="fas fa-lightbulb mr-2"></i>${s}</li>`;
        });
        suggestionsHtml += '</ul>';
      }

      validationDiv.innerHTML = `
        <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p class="text-yellow-800 font-semibold">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            ${result.feedback}
          </p>
          ${suggestionsHtml}
        </div>
      `;
    }
  } catch (error) {
    console.error('Error validating response:', error);
    validationDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Validation failed. Please try again.</p>';
  }
}

// Upload file
async function uploadFile(questionId, phase) {
  const fileInput = document.getElementById(questionId);
  const files = fileInput.files;
  const statusDiv = document.getElementById(`upload-status-${questionId}`);
  
  if (files.length === 0) return;
  
  try {
    statusDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Uploading files...</p>';
    
    for (let file of files) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('session_id', state.sessionId);
      formData.append('phase', phase);
      formData.append('question_id', questionId); // Add question_id to associate file with specific question
      
      await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }

    // Reload files
    const filesResponse = await axios.get(`/api/session/${state.sessionId}/files`);
    state.files = filesResponse.data.files;

    statusDiv.innerHTML = '<p class="text-green-600"><i class="fas fa-check-circle mr-2"></i>Files uploaded successfully!</p>';
    
    // Refresh view
    setTimeout(() => showInterviewScreen(), 1000);
  } catch (error) {
    console.error('Error uploading file:', error);
    statusDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Upload failed. Please try again.</p>';
  }
}

// Delete file
async function deleteFile(fileId, questionId) {
  if (!confirm('Are you sure you want to delete this file?')) {
    return;
  }
  
  const statusDiv = document.getElementById(`upload-status-${questionId}`);
  
  try {
    statusDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Deleting file...</p>';
    
    await axios.delete(`/api/upload/${fileId}`);
    
    // Reload files
    const filesResponse = await axios.get(`/api/session/${state.sessionId}/files`);
    state.files = filesResponse.data.files;
    
    statusDiv.innerHTML = '<p class="text-green-600"><i class="fas fa-check-circle mr-2"></i>File deleted successfully!</p>';
    
    // Refresh view
    setTimeout(() => showInterviewScreen(), 1000);
  } catch (error) {
    console.error('Error deleting file:', error);
    statusDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Delete failed. Please try again.</p>';
  }
}

// Save current field values to state before navigation
function saveCurrentFieldValues() {
  // Get all input fields and textareas
  const inputs = document.querySelectorAll('input[type="text"], input[type="number"], textarea');
  inputs.forEach(input => {
    const questionId = input.id;
    if (questionId && input.value.trim()) {
      // Update state.responses with current field value
      if (!state.responses[questionId]) {
        state.responses[questionId] = {};
      }
      state.responses[questionId].answer = input.value.trim();
    }
  });
}

// Navigate to phase
async function navigateToPhase(phaseNumber) {
  // Save any unsaved field values before navigating
  saveCurrentFieldValues();
  
  state.currentPhase = phaseNumber;
  await axios.post('/api/session/update-phase', {
    session_id: state.sessionId,
    phase: phaseNumber
  });
  showInterviewScreen();
}

// Previous phase
function previousPhase() {
  if (state.currentPhase > 1) {
    navigateToPhase(state.currentPhase - 1);
  }
}

// Next phase
function nextPhase() {
  if (state.currentPhase < 5) {
    navigateToPhase(state.currentPhase + 1);
  }
}

// Handle MAT count change - refresh view to show dynamic MAT questions
function handleMatCountChange() {
  const matCountInput = document.getElementById('mat_count');
  if (matCountInput) {
    const count = parseInt(matCountInput.value);
    if (count >= 2 && count <= 10) {
      // Save current field values before refreshing
      saveCurrentFieldValues();
      
      // Update state.responses with the new MAT count
      if (!state.responses['mat_count']) {
        state.responses['mat_count'] = {};
      }
      state.responses['mat_count'].answer = count.toString();
      
      // Refresh the interview screen to show MAT questions
      setTimeout(() => showInterviewScreen(), 100);
    }
  }
}

// Save and Exit
async function saveAndExit() {
  // Save current field values first
  saveCurrentFieldValues();
  
  // Update project progress in database
  if (state.sessionId) {
    try {
      await axios.post('/api/projects/update-progress', {
        session_id: state.sessionId
      });
      
      showLoading('Saving your progress...');
      setTimeout(() => {
        // Return to appropriate dashboard based on user role
        if (state.user && state.user.role === 'admin') {
          showAdminDashboard();
        } else if (state.user) {
          showPMDashboard();
        } else {
          showWelcomeScreen();
        }
      }, 500);
    } catch (error) {
      console.error('Error saving progress:', error);
      alert('Progress saved locally. Returning to dashboard...');
      if (state.user && state.user.role === 'admin') {
        showAdminDashboard();
      } else if (state.user) {
        showPMDashboard();
      } else {
        showWelcomeScreen();
      }
    }
  }
}

// Generate draft
async function generateDraft() {
  // Check if all required questions are completed
  let incompleteQuestions = [];
  let warningOnlyQuestions = [];
  
  for (let phaseData of state.phases) {
    const questions = getQuestionsForPhase(phaseData);
    for (let question of questions) {
      if (question.required) {
        const response = state.responses[question.id];
        
        // For file upload questions, check if files are uploaded
        if (question.type === 'file') {
          // Filter by both phase AND question_id to check files for this specific question
          const sessionFiles = state.files.filter(f => 
            f.phase === phaseData.id && f.question_id === question.id
          );
          
          // If no files uploaded for this required file question
          if (sessionFiles.length === 0) {
            if (question.warningOnly) {
              // Warning only - add to warnings list but don't block
              warningOnlyQuestions.push(`Section ${phaseData.id}, Q: "${question.text.substring(0, 50)}..."`);
            } else {
              // Hard requirement - block submission
              incompleteQuestions.push(`Section ${phaseData.id}, Q: "${question.text.substring(0, 50)}..."`);
            }
          }
        } else {
          // For non-file questions
          // Check if question needs AI validation and isn't complete
          if (question.validationRules.aiValidation && !response?.is_complete) {
            incompleteQuestions.push(`Section ${phaseData.id}, Q: "${question.text.substring(0, 50)}..."`);
          }
          // Check if question has no answer at all
          if (!response?.answer || response.answer.trim().length === 0) {
            incompleteQuestions.push(`Section ${phaseData.id}, Q: "${question.text.substring(0, 50)}..."`);
          }
        }
      }
    }
  }
  
  // Block if there are hard requirements not met
  if (incompleteQuestions.length > 0) {
    const message = `Please complete and validate all required questions before generating the draft:\n\n${incompleteQuestions.slice(0, 5).join('\n')}${incompleteQuestions.length > 5 ? `\n\n... and ${incompleteQuestions.length - 5} more questions` : ''}`;
    alert(message);
    return;
  }
  
  // Show warnings but allow submission
  if (warningOnlyQuestions.length > 0) {
    const warningMessage = `WARNING: The following documents are missing but you can still proceed:\n\n${warningOnlyQuestions.slice(0, 5).join('\n')}${warningOnlyQuestions.length > 5 ? `\n\n... and ${warningOnlyQuestions.length - 5} more documents` : ''}\n\nDo you want to continue without these documents?`;
    if (!confirm(warningMessage)) {
      return;
    }
  }
  
  if (!confirm('All required questions are complete. Generate draft case study now?')) {
    return;
  }

  try {
    showLoading('Generating draft case study... This may take a minute.');
    
    const response = await axios.post('/api/draft/generate', {
      session_id: state.sessionId
    });

    if (response.data.success) {
      await loadSession(state.sessionId);
    }
  } catch (error) {
    console.error('Error generating draft:', error);
    showError('Failed to generate draft. Please try again.');
    showInterviewScreen();
  }
}

// Show draft screen
async function showDraftScreen() {
  try {
    const draftResponse = await axios.get(`/api/draft/${state.sessionId}`);
    const draft = draftResponse.data.draft;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-gradient-to-r from-green-600 to-green-800 rounded-lg shadow-lg p-6 mb-6 text-white">
          <h2 class="text-2xl font-bold mb-2">
            <i class="fas fa-file-alt mr-2"></i>
            Draft Case Study
          </h2>
          <p class="text-green-100">Review and edit your case study before submitting to the marketing team.</p>
        </div>

        <!-- Draft Editor -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
          <textarea 
            id="draft-editor"
            rows="30"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono text-sm"
          >${draft.draft_content}</textarea>
          
          <div class="flex gap-3 mt-4">
            <button 
              onclick="saveDraftChanges()"
              class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              <i class="fas fa-save mr-2"></i>
              Save Changes
            </button>
            <button 
              onclick="submitDraft()"
              class="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              <i class="fas fa-paper-plane mr-2"></i>
              Submit to Marketing Team
            </button>
            <button 
              onclick="backToInterview()"
              class="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              <i class="fas fa-arrow-left mr-2"></i>
              Back to Interview
            </button>
          </div>
          
          <div id="draft-status" class="mt-4"></div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error loading draft:', error);
    showError('Failed to load draft');
  }
}

// Save draft changes
async function saveDraftChanges() {
  const draftContent = document.getElementById('draft-editor').value;
  const statusDiv = document.getElementById('draft-status');
  
  try {
    statusDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Saving changes...</p>';
    
    await axios.post('/api/draft/update', {
      session_id: state.sessionId,
      draft_content: draftContent
    });

    statusDiv.innerHTML = '<p class="text-green-600"><i class="fas fa-check-circle mr-2"></i>Changes saved successfully!</p>';
    setTimeout(() => statusDiv.innerHTML = '', 3000);
  } catch (error) {
    console.error('Error saving draft:', error);
    statusDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Failed to save changes.</p>';
  }
}

// Submit draft
async function submitDraft() {
  // Prompt for PM's boss email
  const pmBossEmail = prompt(
    'Please enter the email address of the PM\'s manager/boss who should receive a copy of this case study:\n\n' +
    '(Leave blank if not applicable. The marketing team will always receive a copy.)'
  );
  
  // User clicked cancel
  if (pmBossEmail === null) {
    return;
  }
  
  // Validate email if provided
  if (pmBossEmail && pmBossEmail.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(pmBossEmail.trim())) {
      alert('Please enter a valid email address.');
      return;
    }
  }

  // Final confirmation
  const recipientInfo = pmBossEmail && pmBossEmail.trim() 
    ? `marketing team and PM's manager (${pmBossEmail.trim()})` 
    : 'marketing team';
  
  if (!confirm(`This will submit the draft to the ${recipientInfo} via email. Continue?`)) {
    return;
  }

  const statusDiv = document.getElementById('draft-status');
  
  try {
    statusDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Submitting draft...</p>';
    
    const response = await axios.post('/api/draft/submit', {
      session_id: state.sessionId,
      pm_boss_email: pmBossEmail && pmBossEmail.trim() ? pmBossEmail.trim() : null
    });

    // Update project progress to mark as submitted
    await axios.post('/api/projects/update-progress', {
      session_id: state.sessionId
    });

    statusDiv.innerHTML = `
      <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p class="text-green-800 font-semibold">
          <i class="fas fa-check-circle mr-2"></i>
          ${response.data.message || 'Draft submitted successfully! The marketing team will review your case study.'}
        </p>
      </div>
    `;

    setTimeout(() => {
      // Return to appropriate dashboard
      if (state.user && state.user.role === 'admin') {
        showAdminDashboard();
      } else if (state.user) {
        showPMDashboard();
      } else {
        showWelcomeScreen();
      }
    }, 3000);
  } catch (error) {
    console.error('Error submitting draft:', error);
    console.error('Error response:', error.response);
    console.error('Error response data:', error.response?.data);
    
    const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Failed to submit draft';
    const errorDetails = error.response?.data?.details || '';
    const errorHint = error.response?.data?.hint || '';
    
    statusDiv.innerHTML = `
      <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded">
        <p class="text-red-800 font-semibold mb-2">
          <i class="fas fa-exclamation-circle mr-2"></i>
          Failed to submit draft
        </p>
        <p class="text-red-700 text-sm mb-2">${errorMessage}</p>
        ${errorDetails && errorDetails !== errorMessage ? `<p class="text-red-600 text-sm mb-2"><strong>Details:</strong> ${errorDetails}</p>` : ''}
        ${errorHint ? `<p class="text-red-600 text-sm mt-2"><i class="fas fa-info-circle mr-1"></i>${errorHint}</p>` : ''}
        <p class="text-red-500 text-xs mt-3"><strong>Tip:</strong> Check browser console (F12) for more details</p>
      </div>
    `;
  }
}

// Back to interview
function backToInterview() {
  state.session.status = 'in_progress';
  showInterviewScreen();
}

// Show loading screen
function showLoading(message = 'Loading...') {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="text-center py-12">
      <i class="fas fa-spinner fa-spin text-4xl text-blue-600 mb-4"></i>
      <p class="text-gray-600 text-lg">${message}</p>
    </div>
  `;
}

// Show error
function showError(message) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
      <p class="text-red-800 font-semibold">
        <i class="fas fa-exclamation-circle mr-2"></i>
        ${message}
      </p>
    </div>
  `;
}

// Show success
function showSuccess(message) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
      <p class="text-green-800 font-semibold">
        <i class="fas fa-check-circle mr-2"></i>
        ${message}
      </p>
    </div>
  `;
}
