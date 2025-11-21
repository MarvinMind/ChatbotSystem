-- Seed Test Data for Renoir Case Study System
-- Run with: npx wrangler d1 execute casestudy-production --local --file=./seed-test-data.sql

-- Clear existing test data (except admin)
DELETE FROM drafts WHERE session_id IN (SELECT id FROM sessions WHERE user_id != 1);
DELETE FROM uploaded_files WHERE session_id IN (SELECT id FROM sessions WHERE user_id != 1);
DELETE FROM responses WHERE session_id IN (SELECT id FROM sessions WHERE user_id != 1);
DELETE FROM sessions WHERE user_id != 1;
DELETE FROM pm_assignments WHERE pm_user_id != 1 AND om_user_id != 1;
DELETE FROM projects WHERE user_id != 1;
DELETE FROM users WHERE id != 1;

-- Insert Test Users
-- Password for all test users: "password123" (SHA-256 hash)
-- Hash generated with: echo -n "password123" | sha256sum

INSERT INTO users (id, email, name, password_hash, role, created_at, last_login) VALUES
(2, 'john.smith@renoirgroup.com', 'John Smith', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', datetime('now'), NULL),
(3, 'sarah.jones@renoirgroup.com', 'Sarah Jones', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', datetime('now'), NULL),
(4, 'michael.brown@renoirgroup.com', 'Michael Brown', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'pm', datetime('now'), NULL),
(5, 'emma.wilson@renoirgroup.com', 'Emma Wilson', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'operations_manager', datetime('now'), NULL),
(6, 'david.taylor@renoirgroup.com', 'David Taylor', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'operations_manager', datetime('now'), NULL),
(7, 'lisa.anderson@renoirgroup.com', 'Lisa Anderson', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'marketing_manager', datetime('now'), NULL);

-- Insert PM-OM Assignments
INSERT INTO pm_assignments (pm_user_id, om_user_id, assigned_by, assigned_at) VALUES
(2, 5, 1, datetime('now')),
(3, 5, 1, datetime('now')),
(4, 6, 1, datetime('now'));

-- Insert Sample Projects
INSERT INTO projects (id, user_id, session_id, project_name, client_name, status, progress_percentage, current_section, created_at, updated_at) VALUES
(1, 2, 'session_001', 'Shell UK Digital Transformation', 'Shell UK Ltd', 'in_progress', 45, 2, datetime('now', '-5 days'), datetime('now', '-1 day')),
(2, 3, 'session_002', 'BHP Mining Operations Improvement', 'BHP Billiton', 'in_progress', 75, 4, datetime('now', '-10 days'), datetime('now', '-2 hours')),
(3, 4, 'session_003', 'HSBC Process Optimization', 'HSBC Bank PLC', 'draft_ready', 100, 5, datetime('now', '-15 days'), datetime('now', '-1 day')),
(4, 2, 'session_004', 'Toyota Manufacturing Excellence', 'Toyota Motor Manufacturing UK', 'submitted', 100, 5, datetime('now', '-20 days'), datetime('now', '-3 days'));

-- Insert Sample Sessions
INSERT INTO sessions (id, consultant_name, consultant_email, client_name, current_phase, status, user_id, created_at, updated_at) VALUES
('session_001', 'James Mitchell', 'james.mitchell@renoirgroup.com', 'Shell UK Ltd', 2, 'in_progress', 2, datetime('now', '-5 days'), datetime('now', '-1 day')),
('session_002', 'Rachel Green', 'rachel.green@renoirgroup.com', 'BHP Billiton', 4, 'in_progress', 3, datetime('now', '-10 days'), datetime('now', '-2 hours')),
('session_003', 'Robert Chen', 'robert.chen@renoirgroup.com', 'HSBC Bank PLC', 5, 'draft_ready', 4, datetime('now', '-15 days'), datetime('now', '-1 day')),
('session_004', 'Maria Garcia', 'maria.garcia@renoirgroup.com', 'Toyota Motor Manufacturing UK', 5, 'submitted', 2, datetime('now', '-20 days'), datetime('now', '-3 days'));

-- Insert Sample Responses (Section 1 for first project)
INSERT INTO responses (session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, created_at, updated_at) VALUES
('session_001', 1, 'client_legal_name', 'What is the complete legal name?', 'Shell UK Limited (Shell International Operations Division)', 1, 1, datetime('now', '-5 days'), datetime('now', '-5 days')),
('session_001', 1, 'project_country', 'In which Country is the Project located?', 'United Kingdom', 0, 1, datetime('now', '-5 days'), datetime('now', '-5 days')),
('session_001', 1, 'client_industry', 'In which Industry does the Client operate?', 'Oil & Gas and Petrochemicals', 0, 1, datetime('now', '-5 days'), datetime('now', '-5 days')),
('session_001', 1, 'client_sector', 'Please select the specific Sector:', 'Downstream (Refining & Marketing)', 0, 1, datetime('now', '-5 days'), datetime('now', '-5 days')),
('session_001', 1, 'client_context', 'Client background', 'Shell UK is one of the largest integrated energy companies in the UK, with operations spanning upstream exploration, downstream refining, and retail. The company employs over 5,000 people across multiple sites including the Stanlow refinery. They have been facing increased pressure from digital transformation initiatives and needed to modernize their operations management systems.', 2, 1, datetime('now', '-5 days'), datetime('now', '-5 days'));

-- Insert Sample Responses (Section 2 for first project)
INSERT INTO responses (session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, created_at, updated_at) VALUES
('session_001', 2, 'business_problem', 'What was the specific business problem?', 'Shell UK Downstream operations were experiencing significant inefficiencies in their refinery scheduling processes, leading to 15% unplanned downtime, £2.5M annual losses due to suboptimal crude oil blending, and delayed response times to market changes. The existing legacy systems were fragmented across departments, making real-time decision-making nearly impossible.', 2, 1, datetime('now', '-4 days'), datetime('now', '-4 days')),
('session_001', 2, 'baseline_metrics', 'What were the baseline metrics?', 'Baseline performance before intervention: Refinery utilization: 72% (target 85%), Unplanned downtime: 15% of total operating hours, Average crude blend optimization cycle: 4 days, Inventory carrying costs: £8M annually, Planning cycle time: 6 weeks for quarterly plans, Data accuracy: 68% due to manual entry errors', 3, 1, datetime('now', '-4 days'), datetime('now', '-4 days')),
('session_001', 2, 'business_case', 'The Analysis Business Case', 'The analysis proposal identified potential savings of £4.2M annually through improved refinery scheduling and crude blend optimization. The business case projected: 3:1 ROI, 18-month payback period, £2.5M from reduced unplanned downtime, £1.2M from optimized crude blending, £500K from reduced inventory carrying costs. Target was to increase refinery utilization from 72% to 85% and reduce planning cycle time by 50%.', 2, 1, datetime('now', '-4 days'), datetime('now', '-4 days'));

-- Insert Sample Responses (Section 3 - MATs)
INSERT INTO responses (session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, created_at, updated_at) VALUES
('session_001', 3, 'project_timeline', 'Project timeline', 'The project was structured as an 18-month engagement split into two phases: Analysis Phase (4 months) and Implementation Phase (14 months). We worked across three main refinery units (Crude Distillation, Catalytic Cracking, and Blending) with a core team of 6 Renoir consultants embedded full-time.', 1, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_count', 'How many MATs?', '4', 0, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_structure', 'MAT Structure', 'MAT 1: Production Scheduling & Planning - Focus on refinery scheduling optimization. MAT 2: Crude Blend Optimization - Optimizing crude oil selection and blending processes. MAT 3: Maintenance Planning - Improving planned maintenance scheduling to minimize downtime. MAT 4: Supply Chain Integration - Linking upstream crude supply with downstream distribution.', 2, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_1_solution', 'MAT 1 details', 'Problem: Production schedules were created manually in spreadsheets, taking 3-4 days to generate and often outdated by the time they were finalized. This led to suboptimal unit utilization and 15% unplanned downtime. Tool/Methodology: Implemented a real-time digital scheduling board integrated with plant historian data. Introduced daily 30-minute MAT meetings using the visual board to make rapid scheduling decisions. Result: Reduced scheduling cycle time from 3-4 days to 4 hours. Increased refinery utilization from 72% to 83%. Reduced unplanned downtime from 15% to 6%.', 3, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_2_solution', 'MAT 2 details', 'Problem: Crude oil blend decisions were made weekly based on static crude assays and historical data, missing opportunities for margin optimization worth £1.2M annually. 4-day delay in decision-making. Tool/Methodology: Developed a crude blend optimizer tool using Python and real-time market data feeds. Established daily blend review meetings with commercial and operations teams. Implemented digital dashboards showing real-time margin opportunities. Result: Reduced blend decision cycle from 4 days to same-day. Captured £1.4M in additional margin through optimal crude selection (117% of target). Improved crude slate flexibility by 35%.', 3, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_3_solution', 'MAT 3 details', 'Problem: Maintenance was scheduled quarterly in isolation from production planning, causing unexpected conflicts and extended downtime. Maintenance overruns cost £800K annually. Tool/Methodology: Integrated maintenance planning with production scheduling using shared digital platform. Weekly maintenance-operations coordination meetings. Introduced predictive maintenance indicators using equipment sensor data. Result: Reduced maintenance-related production disruptions by 68%. Cut maintenance overrun costs from £800K to £250K (saving £550K). Improved planned maintenance execution from 65% on-time to 92% on-time.', 2, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'mat_4_solution', 'MAT 4 details', 'Problem: Crude supply and product distribution operated independently, leading to £8M in excess inventory and frequent stock-outs. No integrated planning between supply and operations. Tool/Methodology: Implemented integrated supply-operations-distribution planning dashboard. Daily supply chain coordination meetings linking all functions. Automated alerts for inventory thresholds and delivery schedules. Result: Reduced inventory carrying costs from £8M to £5.2M (35% reduction saving £2.8M). Eliminated stock-out incidents (down from 12 per quarter to 0). Improved supply chain visibility end-to-end.', 3, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'enabling_system', 'Key Enabling System', 'The primary enabling system was an integrated Excel-based planning dashboard connected to the plant historian (PI System) for real-time data feeds. This provided a single source of truth visible to all MAT teams. We also implemented physical visual boards in each control room showing current status, targets, and issues. The combination of digital dashboards and physical boards created a transparent performance management system that drove daily decision-making.', 2, 1, datetime('now', '-3 days'), datetime('now', '-3 days')),
('session_001', 3, 'behavioral_fix', 'Behavioral Fix', 'The key behavioral locks were: Daily 30-minute MAT stand-up meetings at each unit (Crude, Cracking, Blending) reviewing the visual boards and dashboards. Weekly operations review with plant manager covering all 4 MATs. Monthly leadership review presenting results to Shell UK leadership team. Task accountability boards in each control room with owner names and due dates visible. The daily cadence created a discipline of reviewing data, making decisions, and tracking actions that became embedded in the culture.', 3, 1, datetime('now', '-3 days'), datetime('now', '-3 days'));

-- Insert Sample Responses (Section 4 - Results)
INSERT INTO responses (session_id, phase, question_id, question_text, answer, validation_attempts, is_complete, created_at, updated_at) VALUES
('session_001', 4, 'headline_numbers', 'Headline Numbers', '1) 15% increase in refinery utilization (from 72% to 83%, £2.8M annual benefit), 2) 60% reduction in unplanned downtime (from 15% to 6%, £2.5M annual savings), 3) £1.4M captured in crude blend optimization margin (117% of £1.2M target), 4) 35% reduction in inventory carrying costs (from £8M to £5.2M, saving £2.8M), 5) 92% on-time maintenance execution (up from 65%, saving £550K in overrun costs). Total annual benefits: £10.1M vs £4.2M target (240% achievement).', 4, 1, datetime('now', '-2 days'), datetime('now', '-2 days')),
('session_001', 4, 'approval_status', 'Approval Status', 'Status: APPROVED. Reference letter signed by Operations Director Tom Harrison on 15th October 2024. Contact: Tom Harrison, Operations Director Downstream UK, tom.harrison@shell.com, +44 20 7934 1234. Logo use and case study publication approved. No restrictions on sharing results externally.', 1, 1, datetime('now', '-2 days'), datetime('now', '-2 days')),
('session_001', 4, 'client_champion', 'Client quotes', 'Tom Harrison, Operations Director Downstream UK: "The Renoir team helped us achieve results we honestly didn''t think were possible. The £10.1M in annual benefits exceeded our original business case by 140%. What impressed me most was how they embedded the changes into our daily routines - this isn''t a flash in the pan, these improvements are sustainable. The daily MAT meetings have become part of our DNA."', 2, 1, datetime('now', '-2 days'), datetime('now', '-2 days'));

-- Verify data inserted
SELECT 'Users inserted:' as status, COUNT(*) as count FROM users;
SELECT 'Projects inserted:' as status, COUNT(*) as count FROM projects;
SELECT 'Sessions inserted:' as status, COUNT(*) as count FROM sessions;
SELECT 'Responses inserted:' as status, COUNT(*) as count FROM responses;
