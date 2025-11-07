-- Migration: User Management System with 4 Roles
-- Date: 2025-11-03
-- Description: Add Operations Manager role and PM-to-OM assignment table

-- Create PM-to-OM mapping table
CREATE TABLE IF NOT EXISTS pm_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pm_user_id INTEGER NOT NULL,
  om_user_id INTEGER NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  assigned_by INTEGER,
  FOREIGN KEY (pm_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (om_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_by) REFERENCES users(id),
  UNIQUE(pm_user_id, om_user_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_pm_assignments_pm ON pm_assignments(pm_user_id);
CREATE INDEX IF NOT EXISTS idx_pm_assignments_om ON pm_assignments(om_user_id);

-- Add last_password_change column to users table
-- Note: SQLite doesn't support ALTER TABLE ADD COLUMN with DEFAULT for existing tables
-- So we'll handle this in the application code for existing users
ALTER TABLE users ADD COLUMN last_password_change DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Update existing admin user role from 'admin' to keep it consistent
-- The role field will support: 'pm', 'operations_manager', 'marketing_manager', 'admin'
UPDATE users SET role = 'admin' WHERE role = 'admin';

-- Note: Existing 'admin' role users remain as 'admin'
-- No data changes needed as we're adding new functionality
