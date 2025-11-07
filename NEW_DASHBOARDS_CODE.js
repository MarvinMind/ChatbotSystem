// ========================================
// OPERATIONS MANAGER DASHBOARD
// ========================================

async function showOMDashboard() {
  try {
    showLoading('Loading your team\'s projects...');
    
    // Load projects for this OM's assigned PMs
    const response = await axios.get(`/api/projects/om/${state.user.id}`);
    state.projects = response.data.projects || [];

    // Load OM's assignments
    const assignmentsResponse = await axios.get(`/api/admin/om-assignments/${state.user.id}`);
    const assignments = assignmentsResponse.data.assignments || [];

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="fade-in">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6 border-t-4" style="border-color: #6FB43F;">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold mb-2" style="color: #6FB43F;">
                <i class="fas fa-users-cog mr-2"></i>
                Operations Manager Dashboard
              </h1>
              <p class="text-gray-600">Your Team's Case Studies</p>
            </div>
            <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
              <i class="fas fa-sign-out-alt mr-1"></i> Logout
            </button>
          </div>
        </div>

        <!-- Your Team Section -->
        <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-users mr-2"></i>
            Your Team (${assignments.length} PMs)
          </h2>
          ${assignments.length === 0 ? `
            <p class="text-gray-500 text-center py-6">No PMs assigned to you yet. Contact an administrator to assign PMs to your team.</p>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${assignments.map(a => `
                <div class="border rounded-lg p-4 hover:shadow-md transition">
                  <div class="font-semibold text-gray-800">${a.pm_name}</div>
                  <div class="text-sm text-gray-600">${a.pm_email}</div>
                  <div class="text-xs text-gray-400 mt-2">Assigned: ${new Date(a.assigned_at).toLocaleDateString()}</div>
                </div>
              `).join('')}
            </div>
          `}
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

        <!-- Projects List (same as admin dashboard but filtered) -->
        <div class="bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">
            <i class="fas fa-list mr-2"></i>
            Team Case Studies
          </h2>
          
          ${state.projects.length === 0 ? `
            <div class="text-center py-12 text-gray-500">
              <i class="fas fa-folder-open text-6xl mb-4 opacity-20"></i>
              <p class="text-lg">No projects yet from your team</p>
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
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Updated</th>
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
                          <span class="text-xs text-gray-600">${project.progress_percentage}%</span>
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
                      <td class="px-4 py-3 text-sm text-gray-600">${new Date(project.updated_at).toLocaleDateString()}</td>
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
  // Same as current showAdminDashboard but without admin management link
  try {
    showLoading('Loading all projects...');
    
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
                <i class="fas fa-chart-line mr-2"></i>
                Marketing Manager Dashboard
              </h1>
              <p class="text-gray-600">All Case Studies Overview</p>
            </div>
            <button onclick="logout()" class="text-red-600 hover:text-red-800 font-bold">
              <i class="fas fa-sign-out-alt mr-1"></i> Logout
            </button>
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
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Updated</th>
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
                          <span class="text-xs text-gray-600">${project.progress_percentage}%</span>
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
                      <td class="px-4 py-3 text-sm text-gray-600">${new Date(project.updated_at).toLocaleDateString()}</td>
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

// NOTE: This code needs to be inserted into public/static/app.js before the showNewProjectModal function
