-- Add question_id column to uploaded_files table
-- This allows files to be associated with specific questions within a phase
ALTER TABLE uploaded_files ADD COLUMN question_id TEXT;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_files_question ON uploaded_files(session_id, phase, question_id);
