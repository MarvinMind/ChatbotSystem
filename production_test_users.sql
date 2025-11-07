-- Production Test Users for New Roles
-- Password for all test users: "password123"
-- SHA-256 hash: ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f

-- Operations Manager (OM)
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('om.manager@renoirgroup.com', 'Sarah Operations', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'operations_manager', CURRENT_TIMESTAMP);

-- Marketing Manager
INSERT OR IGNORE INTO users (email, name, password_hash, role, created_at)
VALUES ('marketing.manager@renoirgroup.com', 'Mike Marketing', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'marketing_manager', CURRENT_TIMESTAMP);
