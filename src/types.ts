export interface Bindings {
  DB: D1Database;
  R2: R2Bucket;
  OPENAI_API_KEY: string;
  RESEND_API_KEY: string;
  MARKETING_EMAIL: string;
}

export interface Session {
  id: string;
  consultant_name: string;
  consultant_email: string;
  client_name: string | null;
  current_phase: number;
  status: 'in_progress' | 'draft_ready' | 'submitted';
  created_at: string;
  updated_at: string;
}

export interface Response {
  id: number;
  session_id: string;
  phase: number;
  question_id: string;
  question_text: string;
  answer: string | null;
  validation_attempts: number;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadedFile {
  id: number;
  session_id: string;
  phase: number;
  file_name: string;
  file_type: string;
  file_size: number;
  r2_key: string;
  uploaded_at: string;
}

export interface Draft {
  id: number;
  session_id: string;
  draft_content: string;
  version: number;
  created_at: string;
}

export interface ValidationResult {
  isValid: boolean;
  feedback: string;
  suggestions?: string[];
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'pm' | 'operations_manager' | 'marketing_manager' | 'admin';
  created_at: string;
  last_login: string | null;
  last_password_change: string | null;
}

export interface PMAssignment {
  id: number;
  pm_user_id: number;
  om_user_id: number;
  assigned_at: string;
  assigned_by: number | null;
}
