-- Add PM's boss email field to projects table
ALTER TABLE projects ADD COLUMN pm_boss_email TEXT;

-- Add comment explaining the field
-- This field stores the email of the PM's line manager/boss who should receive a copy of the case study draft
