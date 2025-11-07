-- Test Users for All 4 Roles
-- All test passwords are: "password123"
-- SHA-256 hash of "password123": ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f

-- Operations Manager (OM)
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('om.manager@renoirgroup.com', 'Sarah Operations', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'operations_manager', CURRENT_TIMESTAMP);

-- Marketing Manager
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('marketing.manager@renoirgroup.com', 'Mike Marketing', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'marketing_manager', CURRENT_TIMESTAMP);

-- Additional Project Manager for testing OM assignments
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('pm2@renoirgroup.com', 'Jane PM', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', CURRENT_TIMESTAMP);

-- Another Project Manager
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('pm3@renoirgroup.com', 'Bob PM', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', CURRENT_TIMESTAMP);
