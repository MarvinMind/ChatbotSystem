export interface Question {
  id: string;
  text: string;
  placeholder?: string;
  type: 'text' | 'textarea' | 'file';
  required: boolean;
  validationRules: {
    minLength?: number;
    requiresNumbers?: boolean;
    requiresPercentages?: boolean;
    requiresFinancialData?: boolean;
    aiValidation: boolean;
    aiValidationPrompt?: string;
  };
}

export interface Phase {
  id: number;
  title: string;
  description: string;
  questions: Question[];
}

export const phases: Phase[] = [
  {
    id: 1,
    title: "Phase 1: Client and Context Foundation",
    description: "Let's start with the basics - understanding your client and the context that created the need for this engagement.",
    questions: [
      {
        id: "client_legal_name",
        text: "What is the complete legal name and business unit designation of the client?",
        placeholder: "e.g., Acme Manufacturing Ltd. (Acme Corp - European Operations Division)",
        type: "text",
        required: true,
        validationRules: {
          minLength: 10,
          aiValidation: true,
          aiValidationPrompt: "Verify this is a complete legal business name with proper structure (parent company, division, etc.). Push back if it's too generic or incomplete."
        }
      },
      {
        id: "client_context",
        text: "Provide background context about the client company - what they do, their scale, market position, and significance.",
        placeholder: "e.g., Viracopos International Airport (VCP) in Campinas is one of Brazil's busiest cargo hubs, handling a significant share of the country's import and export volume. The facility employs 2,500 staff and processes over 500,000 tons of cargo annually...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "This should provide clear context about the client's business, scale, and market position. Look for specific details about what they do, their size, and why they're significant. Generic descriptions should be challenged."
        }
      },
      {
        id: "organizational_context",
        text: "Walk me through the specific organizational context that created the need for this engagement. What was happening in the organization?",
        placeholder: "Describe the organizational changes, challenges, market pressures, or internal issues...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "This should describe specific organizational circumstances, not generic statements. Look for: specific changes, timelines, pressures, internal challenges. Push back if too vague."
        }
      },
      {
        id: "must_win_targets",
        text: "Define the 'Must-Win targets' in specific, quantitative terms. What exactly needed to be achieved?",
        placeholder: "e.g., Reduce operational costs by 15%, improve safety compliance to 95%, increase production by 20%...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          requiresNumbers: true,
          aiValidation: true,
          aiValidationPrompt: "This MUST include specific numbers, percentages, or quantifiable targets. Push back hard if answers are vague like 'improve efficiency' without numbers."
        }
      },
      {
        id: "gap_to_potential",
        text: "What was the 'Gap-to-Potential'? Provide specific baseline metrics and target metrics.",
        placeholder: "e.g., Current state: 67% efficiency, Target state: 90% efficiency, Gap: 23%...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          requiresNumbers: true,
          requiresPercentages: true,
          aiValidation: true,
          aiValidationPrompt: "Must include baseline metrics AND target metrics with specific numbers. Push back if only describing the gap without concrete numbers."
        }
      },
      {
        id: "baseline_operational_state",
        text: "Describe the baseline operational state and specific pain points before implementation.",
        placeholder: "Detail the operational challenges, inefficiencies, safety issues, productivity problems...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should include specific operational issues, not general problems. Look for concrete examples of pain points."
        }
      },
      {
        id: "why_renoir",
        text: "What were the decision factors that led the client to partner with Renoir specifically?",
        placeholder: "Competitive advantages, past experience, methodology fit, specific capabilities...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should explain specific reasons for choosing Renoir over alternatives. Generic answers should be challenged."
        }
      },
      {
        id: "phase1_documents",
        text: "Upload any relevant documents (organizational charts, initial assessment reports, client briefs, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 2,
    title: "Phase 2: Project Architecture and Evolution",
    description: "Now let's understand how this project was structured, scoped, and evolved from concept to full implementation.",
    questions: [
      {
        id: "project_structure",
        text: "Detail how this project was structured and scoped. What was the original scope versus the final engagement?",
        placeholder: "Describe pilot phase, expansion phases, changes in scope...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should clearly distinguish between original and final scope. Look for specific phases, expansion triggers, and scope evolution."
        }
      },
      {
        id: "asset_selection_criteria",
        text: "What were the specific criteria for asset/site selection? Why were particular locations chosen?",
        placeholder: "Selection criteria, site characteristics, strategic importance...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should provide clear selection criteria, not just list the assets. Challenge vague answers."
        }
      },
      {
        id: "timeline_milestones",
        text: "Provide the complete timeline with key milestones, decision points, and expansion triggers.",
        placeholder: "e.g., Month 1-3: Pilot at Asset A, Month 4: Go/No-go decision, Month 5-8: Rollout to Assets B&C...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Must include specific dates/timeframes and key decision points. Push back if timeline is too vague or missing critical milestones."
        }
      },
      {
        id: "stakeholder_map",
        text: "Provide a complete stakeholder map: transformation team (taskforce), Management Action Teams (MATs), Client Leadership, and Renoir team structure.",
        placeholder: "List roles, names (if approved), team structures, reporting lines...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should clearly define different stakeholder groups and their roles. Challenge if organizational structure is unclear."
        }
      },
      {
        id: "resource_allocation",
        text: "Describe the resource allocation and consultant deployment strategy. How many consultants, where deployed, what roles?",
        placeholder: "e.g., 3 consultants at Asset A (1 lead, 2 embedded), 2 consultants at Asset B...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          requiresNumbers: true,
          aiValidation: true,
          aiValidationPrompt: "Must include specific numbers of consultants and their deployment locations/roles."
        }
      },
      {
        id: "phase2_documents",
        text: "Upload relevant documents (project charter, org charts, timeline diagrams, resource plans, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 3,
    title: "Phase 3: Operating Cadence Methodology Deep-Dive",
    description: "Let's dive deep into the Operating Cadence and MAT structure. This is critical - I need comprehensive methodology details.",
    questions: [
      {
        id: "mat_cadence_definition",
        text: "Provide a precise definition of the MAT/Cadence meetings: types, frequency, duration, attendees, agendas, and outputs.",
        placeholder: "e.g., Weekly MAT meetings (90 min), Daily standup (15 min), Monthly leadership review (2 hrs)...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 150,
          aiValidation: true,
          aiValidationPrompt: "Must include ALL elements: meeting types, frequency, duration, who attends, what's discussed, what outputs are produced. Challenge incomplete answers."
        }
      },
      {
        id: "objectives_hierarchy",
        text: "Explain the hierarchy: in-year objectives → key results → milestone deliverables → weekly tasks. How are these connected?",
        placeholder: "Describe the cascading structure from annual goals down to daily tasks...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should clearly explain the cascading logic and connections between levels. Push back if the hierarchy isn't clear."
        }
      },
      {
        id: "tools_and_templates",
        text: "What specific templates, software tools, or systems were used for objective setting, task tracking, and performance monitoring?",
        placeholder: "Task boards, Excel templates, software platforms, visual management tools...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should name specific tools/templates, not generic descriptions. Ask for concrete examples."
        }
      },
      {
        id: "standard_work",
        text: "How was 'standard work' defined and integrated into daily/weekly routines?",
        placeholder: "Description of standard work processes, integration methods, examples...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should explain what standard work means in this context and HOW it was implemented, not just that it was done."
        }
      },
      {
        id: "new_roles_training",
        text: "What new roles were created (MAT chairs, integrators, etc.) and what training was provided?",
        placeholder: "Role descriptions, responsibilities, training programs, duration...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should include both role definitions AND training details. Challenge if either is missing."
        }
      },
      {
        id: "governance_structure",
        text: "Describe the governance structure connecting ground execution with top leadership.",
        placeholder: "Reporting flows, escalation paths, decision-making processes...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should explain HOW information flows up and decisions flow down. Challenge vague organizational descriptions."
        }
      },
      {
        id: "phase3_documents",
        text: "Upload documents (meeting templates, task board examples, governance charts, training materials, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 4,
    title: "Phase 4: Implementation Mechanics and Interventions",
    description: "How exactly did Renoir consultants operate on the ground? Let's get specific about daily activities and interventions.",
    questions: [
      {
        id: "consultant_daily_activities",
        text: "Describe the daily and weekly activities of embedded Renoir consultants. What did a typical day/week look like?",
        placeholder: "Morning routines, gemba walks, coaching sessions, meeting facilitation...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should provide a concrete picture of consultant activities, not generic consulting descriptions. Look for specific routines and activities."
        }
      },
      {
        id: "coaching_methodologies",
        text: "What specific coaching methodologies and behavioral frameworks were employed?",
        placeholder: "Coaching techniques, behavioral models, feedback mechanisms...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should name specific methodologies/frameworks, not just say 'we coached people'. Ask for concrete examples."
        }
      },
      {
        id: "process_system_effectiveness",
        text: "Describe 'Process & System Effectiveness' interventions with concrete examples.",
        placeholder: "Specific process improvements, system changes, examples of interventions...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "MUST include concrete examples, not theoretical descriptions. Push back if no specific examples are provided."
        }
      },
      {
        id: "behavioral_audits",
        text: "Explain the behavioral alignment audit processes and criteria used.",
        placeholder: "Audit frequency, assessment criteria, scoring methods, feedback loops...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should explain the audit process in detail including criteria and methods. Generic descriptions should be challenged."
        }
      },
      {
        id: "change_management",
        text: "Describe the change management approach for guiding teams through the 'change emotional curve'.",
        placeholder: "Stages addressed, interventions at each stage, support mechanisms...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should show understanding of change psychology and specific interventions. Challenge if too theoretical."
        }
      },
      {
        id: "task_board_improvements",
        text: "What task board quality improvements and daily management solutions were implemented?",
        placeholder: "Visual management enhancements, daily huddle improvements, tracking mechanisms...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should provide specific improvements made, not just describe task boards in general."
        }
      },
      {
        id: "initiative_prioritization",
        text: "Explain the initiative prioritization framework tied to annual targets.",
        placeholder: "Prioritization criteria, decision-making process, target alignment...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should explain a clear framework, not just say initiatives were prioritized."
        }
      },
      {
        id: "phase4_documents",
        text: "Upload documents (coaching guides, audit templates, task board photos, change management materials, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 5,
    title: "Phase 5: Measurement Systems and Data",
    description: "Now let's capture the complete measurement framework. This is critical - I need precise metrics and definitions.",
    questions: [
      {
        id: "baseline_metrics",
        text: "Provide baseline metrics for ALL key operational indicators before implementation. Include specific numbers.",
        placeholder: "e.g., Safety incidents: 12/month, Production efficiency: 67%, Downtime: 15%, Cost per unit: $X...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          requiresNumbers: true,
          aiValidation: true,
          aiValidationPrompt: "MUST include specific baseline numbers for each metric. Push back hard on vague descriptions without concrete numbers."
        }
      },
      {
        id: "metric_definitions",
        text: "Provide precise definitions and calculation methods for 'Compliance', 'Process & System Effectiveness', and 'Behaviour Change'.",
        placeholder: "Define each metric, how it's calculated, data sources, measurement frequency...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 150,
          aiValidation: true,
          aiValidationPrompt: "Each metric must have a clear definition and calculation method. Challenge if any are missing or vague."
        }
      },
      {
        id: "results_quantification",
        text: "How did you quantify the results - both operationally and financially? Provide the methodology.",
        placeholder: "Calculation methods, data collection, validation processes, financial conversion methods...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Should explain clear methodology for quantifying both operational and financial results. Generic answers should be challenged."
        }
      },
      {
        id: "percentage_improvements",
        text: "List specific percentage improvements achieved across all measured areas.",
        placeholder: "e.g., Safety compliance: +28%, Production efficiency: +23%, Cost reduction: -15%...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          requiresNumbers: true,
          requiresPercentages: true,
          aiValidation: true,
          aiValidationPrompt: "MUST include specific percentage improvements with before/after numbers. 'Good results' is not acceptable."
        }
      },
      {
        id: "financial_impact",
        text: "Provide financial impact calculations and ROI measurements. Include the calculation methodology.",
        placeholder: "Total financial benefit: $X million, ROI: Y%, Calculation method: ...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          requiresNumbers: true,
          requiresFinancialData: true,
          aiValidation: true,
          aiValidationPrompt: "Must include specific financial numbers and ROI. Push back if only describing financial benefits without numbers."
        }
      },
      {
        id: "audit_methodologies",
        text: "Describe audit methodologies and measurement frequency protocols used.",
        placeholder: "Audit types, frequency, sampling methods, validation processes...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should explain specific audit methods and frequencies, not generic quality assurance descriptions."
        }
      },
      {
        id: "phase5_documents",
        text: "Upload documents (Excel reports, dashboards, audit reports, financial calculations, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 6,
    title: "Phase 6: Results Validation and Sustainability",
    description: "Let's validate the results and understand how sustainability is ensured beyond Renoir's engagement.",
    questions: [
      {
        id: "client_quotes",
        text: "Provide quotes from the client focusing on results achieved and behavior change. Include names and titles if approved.",
        placeholder: "Quote 1: '[Quote text]' - Name, Title\nQuote 2: ...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should include actual quotes (in quotation marks) with attribution. Generic descriptions of client satisfaction are not sufficient."
        }
      },
      {
        id: "sustainability_mechanisms",
        text: "What mechanisms ensure sustainability post-engagement?",
        placeholder: "Embedded processes, trained internal teams, ongoing governance, monitoring systems...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should describe specific mechanisms and structures, not just intentions for sustainability."
        }
      },
      {
        id: "ownership_transfer",
        text: "Describe the ownership transfer processes and ongoing governance structures.",
        placeholder: "Transition timeline, handover activities, governance structures, accountability...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should explain HOW ownership was transferred, not just that it was. Look for specific processes."
        }
      },
      {
        id: "training_documentation",
        text: "What training programs and documentation were provided for continuity?",
        placeholder: "Training programs, participant numbers, documentation types, ongoing support...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should list specific training programs and documentation, not generic capability building."
        }
      },
      {
        id: "success_factors",
        text: "What were the key success factors and critical failure points identified?",
        placeholder: "Top 3-5 success factors, potential failure points, lessons learned...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should provide specific, concrete factors, not generic success principles."
        }
      },
      {
        id: "challenges_mitigation",
        text: "What specific challenges were encountered and what mitigation strategies were employed?",
        placeholder: "Challenge 1: [description] - Mitigation: [strategy]\nChallenge 2: ...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 75,
          aiValidation: true,
          aiValidationPrompt: "Should pair specific challenges with specific mitigations. Generic 'we overcame difficulties' is not sufficient."
        }
      },
      {
        id: "phase6_documents",
        text: "Upload documents (training materials, sustainability plans, governance documents, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  },
  {
    id: 7,
    title: "Phase 7: Legal and Approval Considerations",
    description: "Finally, let's cover the legal and approval requirements for publishing this case study.",
    questions: [
      {
        id: "client_approval",
        text: "Describe the client approval process for case study publication and specific permissions granted.",
        placeholder: "Approval status, approvers, permissions for content use, restrictions...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Should clearly state approval status and any restrictions. Vague approval mentions should be challenged."
        }
      },
      {
        id: "confidentiality_constraints",
        text: "What confidentiality constraints exist? What are the naming/logo usage rights?",
        placeholder: "Can use full name/logo? Restrictions on specific data? Anonymization requirements?...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: true,
          aiValidationPrompt: "Should clearly specify what can and cannot be shared publicly."
        }
      },
      {
        id: "stakeholder_contacts",
        text: "Provide contact information for key stakeholders for potential reference calls (if approved).",
        placeholder: "Name, Title, Email, Phone (if permission granted for reference)...",
        type: "textarea",
        required: false,
        validationRules: {
          minLength: 20,
          aiValidation: false
        }
      },
      {
        id: "corrections_needed",
        text: "Are there any corrections needed to ensure accuracy in the published case study?",
        placeholder: "List any corrections, clarifications, or important nuances...",
        type: "textarea",
        required: false,
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "phase7_documents",
        text: "Upload documents (approval emails, NDAs, permission forms, etc.)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  }
];
