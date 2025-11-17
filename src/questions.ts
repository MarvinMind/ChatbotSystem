export interface Question {
  id: string;
  text: string;
  placeholder?: string;
  type: 'text' | 'textarea' | 'file' | 'number' | 'select' | 'cascading-select';
  required: boolean;
  options?: string[]; // For select dropdowns
  dependsOn?: string; // For cascading selects
  warningOnly?: boolean; // For non-blocking required fields
  validationRules: {
    minLength?: number;
    requiresNumbers?: boolean;
    requiresPercentages?: boolean;
    requiresFinancialData?: boolean;
    aiValidation: boolean;
    aiValidationPrompt?: string;
    minValue?: number;
    maxValue?: number;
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
    title: "Section 1: Client and Context Foundation",
    description: "Let's start with the basics - understanding your client and the context that created the need for this engagement.",
    questions: [
      {
        id: "client_legal_name",
        text: "1. What is the complete legal name and business unit designation of your client?",
        placeholder: "e.g., Acme Manufacturing Ltd. (Acme Corp - European Operations Division)",
        type: "text",
        required: true,
        validationRules: {
          minLength: 10,
          aiValidation: false
        }
      },
      {
        id: "project_country",
        text: "1.2. In which Country is the Project located?",
        placeholder: "Select country or start typing to search...",
        type: "select",
        required: true,
        options: [], // Will be populated from countryData.ts
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "client_industry",
        text: "1.3. In which Industry and Sector does the Client operate?",
        placeholder: "Select industry...",
        type: "select",
        required: true,
        options: [], // Will be populated from industryData.ts
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "client_sector",
        text: "Please select the specific Sector:",
        placeholder: "Select sector (choose industry first)...",
        type: "cascading-select",
        required: true,
        dependsOn: "client_industry",
        options: [], // Will be dynamically populated based on industry
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "client_context",
        text: "2. I've tried to find some info on your client to save you some time, but please review and make any adjustments needed.",
        placeholder: "The system will auto-populate with publicly available information about your client. Please review, edit, and add any missing details...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Does the PM provide substantive information about the client company (industry, size, business model, operations)? Accept answers with real details even if brief. Ignore spelling, grammar, and formatting. Focus ONLY on substance."
        }
      },
      {
        id: "why_renoir_context",
        text: "3. Please walk me through why [Client Name] decided to use Renoir for this engagement. What was happening in the organisation?",
        placeholder: "Describe the organizational challenges, market pressures, internal issues, and why Renoir was selected...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Does the consultant explain why the client engaged Renoir? Accept any reasonable explanation of the organizational situation. Ignore spelling, grammar, and formatting. Focus ONLY on whether they answered the question."
        }
      },
      {
        id: "project_timeline",
        text: "4. Project Timeline: What was the total project duration (after the Analysis), and how many weeks were for 'Focus Process' vs. 'Implementation'?",
        placeholder: "e.g., Total: 18 months. Focus Process: 8 weeks. Implementation: 14 months...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 20,
          requiresNumbers: true,
          aiValidation: false
        }
      },
      {
        id: "team_structure",
        text: "5. The Team: What was the Renoir team structure (e.g., '1 PM, 2 Consultants'), and how big was the full-time client Taskforce?",
        placeholder: "e.g., Renoir: 1 Project Manager, 3 Consultants. Client Taskforce: 8 full-time staff...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 20,
          requiresNumbers: true,
          aiValidation: true,
          aiValidationPrompt: "Does the PM describe the actual Renoir team AND client taskforce with real roles? Reject nonsense, jokes, or obviously fake answers (like 'sausages and carrots'). Accept brief but real answers like '1 PM, 2 Consultants, 8 client staff'. Require actual job roles or team member counts. Ignore formatting but focus on whether real team information is provided."
        }
      }
    ]
  },
  {
    id: 2,
    title: "Section 2: The 'Why' (The Analysis & Business Case)",
    description: "Focus: Get the core problem, the defined gap, and the business case",
    questions: [
      {
        id: "initial_concern",
        text: "The Initial 'In': What was the initial concern or hypothesis we discussed with the client that got us in the door to do the Analysis or straight to work?",
        placeholder: "e.g., Client was concerned about rising operational costs, declining efficiency, safety issues...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 20,
          aiValidation: false
        }
      },
      {
        id: "analysis_findings",
        text: "If we did an analysis with [Client Name] what were the key findings? What was the specific operational gaps we identified (i.e., the difference between their 'current' and 'potential' performance)? If it was straight to work, same thing - what did we commit to achieve and over how long?",
        placeholder: "e.g., Gap Analysis: Current efficiency 67%, potential 90% (23% gap). Key findings: Poor scheduling, excess inventory, maintenance delays...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 100,
          aiValidation: true,
          aiValidationPrompt: "Does the PM describe findings or gaps? Accept ANY answer that mentions what was found or committed to. Ignore spelling, grammar, bullet points, or formatting. Focus ONLY on substance."
        }
      },
      {
        id: "business_case",
        text: "The Business Case: What was the final, agreed-upon financial business case that came out of the Analysis to get project sign-off? (e.g., the 3:1 ROI, the R$X million in savings).",
        placeholder: "e.g., Business case: £2.5M annual savings, 3:1 ROI, 18-month payback period...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          requiresFinancialData: true,
          aiValidation: true,
          aiValidationPrompt: "Does the PM mention ANY financial information (ROI ratio like 3:1, project cost, savings amount)? Even brief mentions like '3:1 ROI, US$1m cost' are PERFECTLY ACCEPTABLE. Accept ALL formatting: bullet points, numbers, brief phrases, full sentences. Focus ONLY on whether financial info exists."
        }
      }
    ]
  },
  {
    id: 3,
    title: "Section 3: The 'How' (The Renoir Solution & Methodology)",
    description: "Focus: Link our specific methodologies to project phases and results",
    questions: [
      {
        id: "focus_process_resistance",
        text: "The 'Focus Process': During the 'Focus Process' phase, what was the biggest area of resistance you found? What new process or solution did you co-develop with the client team to get their buy-in?",
        placeholder: "e.g., Biggest resistance: Middle management feared job losses. Solution: Co-developed new performance dashboard that showed them as champions of change...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          aiValidation: true,
          aiValidationPrompt: "Does the PM describe resistance and solutions? Accept EVERYTHING: numbered lists (1. 2. 3.), bullet points (• ○ -), strategic frameworks, pillar structures. The answer about 'three pillars' with numbered list is EXCELLENT and should be accepted. Ignore ALL formatting. Focus ONLY on whether resistance and solutions are mentioned."
        }
      },
      {
        id: "mat_count",
        text: "How many Management Action Teams (MATs) or workstreams did you have in this project?",
        placeholder: "Enter a number between 2 and 10",
        type: "number",
        required: true,
        validationRules: {
          aiValidation: false,
          minValue: 2,
          maxValue: 10
        }
      },
      {
        id: "mat_structure",
        text: "The MAT Structure: What were the main Management Action Teams (MATs) or workstreams?",
        placeholder: "e.g., MAT 1: Production Scheduling, MAT 2: Quality Control, MAT 3: Maintenance, MAT 4: Procurement...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: false
        }
      },
      {
        id: "enabling_system",
        text: "Key Enabling System: What was the primary system and process changes (IT or non-IT) that enabled the change across these MATs? (e.g., 'a new dashboard,' 'a physical scheduling board,' 'an RPA bot').",
        placeholder: "e.g., Implemented Excel-based performance dashboard visible to all teams, daily huddle boards at each workstation, weekly management review process...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: true,
          aiValidationPrompt: "Does the PM describe any system or process change? Accept ANY mention of tools, systems, dashboards, boards, processes, etc. Ignore spelling, grammar, bullet points, or formatting. Focus ONLY on substance."
        }
      },
      {
        id: "behavioral_fix",
        text: "The Behavioural Fix (Implementation): During the Implementation phase, what was the specific management routines that really locked in the new behaviours?",
        placeholder: "e.g., Daily 15-min stand-up meetings, weekly performance reviews with visual boards, monthly leadership reviews, task accountability boards...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: true,
          aiValidationPrompt: "Does the PM mention management routines or behaviors? Accept ANY mention of meetings, reviews, boards, routines, etc. Ignore spelling, grammar, bullet points, or formatting completely. Focus ONLY on substance."
        }
      }
    ]
  },
  {
    id: 4,
    title: "Section 4: The 'What' (The Results & Proof)",
    description: "Focus: Get the headline numbers and approval assets",
    questions: [
      {
        id: "headline_numbers",
        text: "1. Headline Numbers: Give me the 3-5 biggest, most impressive headline KPIs you achieved. Please express as BOTH percentage AND dollar amounts (e.g., '15% cost reduction (US$3M annual savings)', '38% productivity increase (£1.2M additional revenue)').",
        placeholder: "e.g., 1) 18% operational cost reduction (£2.8M annual savings), 2) 45% improvement in on-time delivery (£500K penalty avoidance), 3) 28% reduction in defects ($400K quality cost savings)...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 50,
          requiresNumbers: true,
          requiresPercentages: true,
          aiValidation: true,
          aiValidationPrompt: "Look for 3-5 headline KPIs with numbers and/or percentages. Accept bullet points or sentences. Focus on whether impressive results are described."
        }
      },
      {
        id: "client_champion",
        text: "3. Upon receiving the signed Client Reference Letter, what are the best Client quotes we can collect for future marketing use?",
        placeholder: "e.g., John Smith, Operations Director. Quote: 'Renoir helped us achieve results we didn't think were possible. The 18% cost reduction exceeded our expectations.'",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 20,
          aiValidation: true,
          aiValidationPrompt: "Accept name and title of champion. Quote is optional but valuable. Don't require perfect quote formatting."
        }
      },
      {
        id: "approval_status",
        text: "2. Approval Status: What's the status on the Client Reference Letter with case study approval? Who is the exact person you need to contact to get the final sign-off for the client reference letter, their logo use and the results?\n\n[Reference letter template - link to be added]",
        placeholder: "e.g., Status: Pending approval. Contact: Jane Doe, Head of Marketing, jane.doe@client.com, +44 123 456 7890. Need to follow up next week...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 20,
          aiValidation: true,
          aiValidationPrompt: "Accept status information and contact details. Don't require perfect formatting. Accept 'not sure' or 'need to check' answers."
        }
      }
    ]
  },
  {
    id: 5,
    title: "Section 5: The 'Wrap-up' (Context & Lessons)",
    description: "Focus: Get context and the 'one thing' to make the next project better",
    questions: [
      {
        id: "decision_factors",
        text: "What were the decision factors that led the client to partner with Renoir specifically?",
        placeholder: "e.g., Past successful project at sister company, reputation in their industry, specific expertise in their operational issues, competitive pricing...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: true,
          aiValidationPrompt: "Accept any genuine attempt to explain why Renoir was chosen. The PM may not know specific details - accept general answers like 'past experience' or 'reputation'."
        }
      },
      {
        id: "one_thing_different",
        text: "The 'One Thing': Last question: What was the one thing you'd do differently to make the next project 10% better or faster?",
        placeholder: "e.g., Start the data collection earlier, engage middle management sooner, allocate more client resources upfront, simplify the reporting process...",
        type: "textarea",
        required: true,
        validationRules: {
          minLength: 30,
          aiValidation: true,
          aiValidationPrompt: "Accept any thoughtful lesson learned or improvement suggestion. This is reflective - accept honest, practical answers."
        }
      },
      {
        id: "pitch_presentation",
        text: "1. Upload the Client Presentation Pitch (before they committed)",
        type: "file",
        required: true,
        warningOnly: true,
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "final_analysis",
        text: "2. Upload the Final Analysis presentation",
        type: "file",
        required: true,
        warningOnly: true,
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "reference_letter",
        text: "3. Upload the signed Reference Letter",
        type: "file",
        required: true,
        warningOnly: true,
        validationRules: {
          aiValidation: false
        }
      },
      {
        id: "supporting_documents",
        text: "4. Upload any other relevant documents (important presentations, reports, charts, photos)",
        type: "file",
        required: false,
        validationRules: {
          aiValidation: false
        }
      }
    ]
  }
];
