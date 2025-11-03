// Application State
let state = {
  sessionId: null,
  session: null,
  currentPhase: 1,
  phases: [],
  responses: {},
  files: []
};

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Load phases configuration
    const phasesResponse = await axios.get('/api/phases');
    state.phases = phasesResponse.data.phases;

    // Check if we have a session in localStorage
    const savedSessionId = localStorage.getItem('case_study_session_id');
    
    if (savedSessionId) {
      // Try to load existing session
      try {
        await loadSession(savedSessionId);
      } catch (error) {
        // Session not found, show welcome screen
        localStorage.removeItem('case_study_session_id');
        showWelcomeScreen();
      }
    } else {
      showWelcomeScreen();
    }
  } catch (error) {
    console.error('Initialization error:', error);
    showError('Failed to initialize application');
  }
});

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
        aiValidationPrompt: `Look for Problem → Solution → Result for MAT ${i}. Accept brief answers that cover the basics.`
      }
    });
  }
  
  // Insert MAT questions after mat_structure
  questions.splice(matStructureIndex + 1, 0, ...matQuestions);
  
  return questions;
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
        Phase ${phase.id}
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
        <button onclick="showWelcomeScreen(); localStorage.removeItem('case_study_session_id')" class="text-red-600 hover:text-red-800">
          <i class="fas fa-sign-out-alt mr-1"></i> Exit Session
        </button>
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
          Previous Phase
        </button>
        
        ${state.currentPhase < 7 ? `
          <button 
            onclick="nextPhase()" 
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
          >
            Next Phase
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
          data-question-text="${question.text.replace(/"/g, '&quot;')}"
          data-validation-rules='${JSON.stringify(question.validationRules)}'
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
  const sessionFiles = state.files.filter(f => f.phase === state.currentPhase);
  
  let filesHtml = '';
  if (sessionFiles.length > 0) {
    filesHtml = '<div class="mt-4"><p class="font-semibold text-gray-700 mb-2">Uploaded files:</p><ul class="space-y-1">';
    sessionFiles.forEach(file => {
      filesHtml += `
        <li class="text-sm text-gray-600">
          <i class="fas fa-file mr-2 text-blue-600"></i>
          ${file.file_name} (${(file.file_size / 1024).toFixed(1)} KB)
        </li>
      `;
    });
    filesHtml += '</ul></div>';
  }
  
  return `
    <div class="question-card question-complete">
      <h3 class="text-lg font-semibold text-gray-800 mb-3">
        ${index + 1}. ${question.text}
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
  const questionId = button.dataset.questionId;
  const phase = parseInt(button.dataset.phase);
  const questionText = button.dataset.questionText;
  const validationRules = JSON.parse(button.dataset.validationRules);
  const needsAI = button.dataset.needsAi === 'true';
  
  if (needsAI) {
    // Complex question - needs AI validation
    validateAndComplete(questionId, phase, questionText, validationRules);
  } else {
    // Simple question - just save and mark complete
    saveAndCompleteSimple(questionId, phase, questionText, validationRules);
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

    validationDiv.innerHTML = `
      <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p class="text-green-800 font-semibold">
          <i class="fas fa-check-circle mr-2"></i>
          Answer saved successfully!
        </p>
      </div>
    `;

    // Refresh the view to show completion
    setTimeout(() => showInterviewScreen(), 1000);
  } catch (error) {
    console.error('Error saving response:', error);
    validationDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Failed to save. Please try again.</p>';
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

// Navigate to phase
async function navigateToPhase(phaseNumber) {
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
      // Refresh the interview screen to show MAT questions
      setTimeout(() => showInterviewScreen(), 100);
    }
  }
}

// Save and Exit
function saveAndExit() {
  // Save session ID to localStorage (it's already saved)
  if (state.sessionId) {
    localStorage.setItem('case_study_session_id', state.sessionId);
    alert('Your progress has been saved! You can return to this case study anytime by using the same browser.');
  }
  
  // Return to welcome screen
  showWelcomeScreen();
}

// Generate draft
async function generateDraft() {
  if (!confirm('This will generate a draft case study based on your responses. Continue?')) {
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
  if (!confirm('This will submit the draft to the marketing team via email. Continue?')) {
    return;
  }

  const statusDiv = document.getElementById('draft-status');
  
  try {
    statusDiv.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Submitting draft...</p>';
    
    await axios.post('/api/draft/submit', {
      session_id: state.sessionId
    });

    statusDiv.innerHTML = `
      <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p class="text-green-800 font-semibold">
          <i class="fas fa-check-circle mr-2"></i>
          Draft submitted successfully! The marketing team will review your case study.
        </p>
      </div>
    `;

    setTimeout(() => {
      localStorage.removeItem('case_study_session_id');
      showWelcomeScreen();
    }, 3000);
  } catch (error) {
    console.error('Error submitting draft:', error);
    statusDiv.innerHTML = '<p class="text-red-600"><i class="fas fa-exclamation-circle mr-2"></i>Failed to submit draft.</p>';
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
