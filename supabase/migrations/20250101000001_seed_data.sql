-- Seed data for Warranty Service Tracker

-- Note: In production, you would create actual auth.users first through Supabase Auth
-- This seed data assumes you'll create users manually or through the app

-- Insert sample profiles (these would normally be created via auth)
-- For development, you can create these users in Supabase Dashboard
-- Password for all demo users: password123

-- Sample profile IDs (you'll need to replace these with actual UUIDs from your Supabase auth.users)
-- Admin: admin@ivrinteriors.com
-- Technician 1: tech1@ivrinteriors.com
-- Technician 2: tech2@ivrinteriors.com
-- Client 1: client1@example.com
-- Staff: staff@ivrinteriors.com

-- For now, we'll use placeholder UUIDs that you should replace with real ones after creating users

-- Sample Clients (independent of user authentication)
INSERT INTO clients (id, company_name, contact_person, email, phone, address) VALUES
('c1111111-1111-1111-1111-111111111111', 'Tech Innovations Pvt Ltd', 'Rajesh Kumar', 'rajesh@techinnovations.com', '+91-9876543210', '123, MG Road, Bangalore, Karnataka 560001'),
('c2222222-2222-2222-2222-222222222222', 'Green Valley Resorts', 'Priya Sharma', 'priya@greenvalley.com', '+91-9876543211', '456, Resort Road, Coorg, Karnataka 571201'),
('c3333333-3333-3333-3333-333333333333', 'Metro Hospital', 'Dr. Amit Patel', 'amit@metrohospital.com', '+91-9876543212', '789, Hospital Street, Mumbai, Maharashtra 400001'),
('c4444444-4444-4444-4444-444444444444', 'Sunrise Apartments', 'Lakshmi Nair', 'lakshmi@sunriseapts.com', '+91-9876543213', '321, Beach Road, Chennai, Tamil Nadu 600001');

-- Sample Projects
INSERT INTO projects (id, client_id, project_name, project_code, description, location, start_date, completion_date, total_value, status) VALUES
('p1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'Office Interior Complete Fit-out', 'PRJ-2024-001', 'Complete interior design and fit-out for 15,000 sq ft office space', 'Bangalore, Karnataka', '2024-03-01', '2024-06-15', 8500000.00, 'completed'),
('p2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'Resort Rooms Renovation', 'PRJ-2024-002', 'Renovation of 50 resort rooms with modern interiors', 'Coorg, Karnataka', '2024-04-01', '2024-08-30', 12000000.00, 'completed'),
('p3333333-3333-3333-3333-333333333333', 'c3333333-3333-3333-3333-333333333333', 'Hospital Reception & Waiting Area', 'PRJ-2024-003', 'Modern hospital reception and patient waiting areas', 'Mumbai, Maharashtra', '2024-05-01', '2024-07-20', 4500000.00, 'completed'),
('p4444444-4444-4444-4444-444444444444', 'c4444444-4444-4444-4444-444444444444', 'Luxury Apartment Interiors', 'PRJ-2024-004', '3 BHK luxury apartment complete interior work', 'Chennai, Tamil Nadu', '2024-09-01', '2024-11-15', 3500000.00, 'active');

-- Sample Warranties
INSERT INTO warranties (id, project_id, start_date, end_date, duration_months, items_covered, terms, notes) VALUES
('w1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', '2024-06-15', '2025-06-15', 12,
 '[
   {"item": "Modular Furniture", "description": "All workstations, cabinets, and storage units"},
   {"item": "False Ceiling", "description": "Gypsum board ceiling with lighting"},
   {"item": "Electrical Work", "description": "Wiring, switches, and fixtures"},
   {"item": "Flooring", "description": "Vinyl flooring in office areas"}
 ]'::jsonb,
 'Warranty covers manufacturing defects and workmanship issues. Does not cover damage due to misuse or natural disasters.',
 'Extended warranty available for purchase'),

('w2222222-2222-2222-2222-222222222222', 'p2222222-2222-2222-2222-222222222222', '2024-08-30', '2026-08-30', 24,
 '[
   {"item": "Furniture", "description": "Beds, wardrobes, and seating"},
   {"item": "Bathroom Fittings", "description": "Sanitary ware and fixtures"},
   {"item": "Wall Treatments", "description": "Paint and wallpaper"},
   {"item": "Flooring", "description": "Wooden and tile flooring"}
 ]'::jsonb,
 '24-month comprehensive warranty. Free replacement of defective items within warranty period.',
 'Annual maintenance visits included'),

('w3333333-3333-3333-3333-333333333333', 'p3333333-3333-3333-3333-333333333333', '2024-07-20', '2025-07-20', 12,
 '[
   {"item": "Reception Desk", "description": "Custom-made reception counter"},
   {"item": "Seating", "description": "Waiting area chairs and sofas"},
   {"item": "Signage", "description": "LED and acrylic signage"},
   {"item": "Lighting", "description": "LED panels and decorative lights"}
 ]'::jsonb,
 'Standard 12-month warranty on all materials and workmanship.',
 'Hospital operates 24/7 - service visits coordinated with facility management');

-- Sample Service Tickets
INSERT INTO service_tickets (
    id, ticket_number, project_id, client_id, warranty_id,
    issue_type, priority, status, title, description,
    preferred_date, is_warranty_covered
) VALUES
-- Open tickets
('t1111111-1111-1111-1111-111111111111', 'WST-20241115-0001', 'p1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'w1111111-1111-1111-1111-111111111111',
 'warranty_claim', 'high', 'open', 'False Ceiling Panel Sagging in Conference Room',
 'One of the ceiling panels in the main conference room is sagging and looks like it might fall. This needs immediate attention as the room is used for client meetings.',
 '2024-11-20 10:00:00+05:30', true),

('t2222222-2222-2222-2222-222222222222', 'WST-20241116-0002', 'p1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'w1111111-1111-1111-1111-111111111111',
 'maintenance', 'medium', 'open', 'Workstation Drawer Slide Broken',
 'The bottom drawer slide on workstation WS-045 is broken and the drawer cannot be opened smoothly.',
 '2024-11-22 14:00:00+05:30', true),

-- Scheduled ticket
('t3333333-3333-3333-3333-333333333333', 'WST-20241114-0003', 'p2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'w2222222-2222-2222-2222-222222222222',
 'repair', 'urgent', 'scheduled', 'Water Leakage from Bathroom in Room 301',
 'Guest reported water leakage from the bathroom ceiling. Water is dripping into the bedroom area. Room has been temporarily closed.',
 '2024-11-19 09:00:00+05:30', true),

-- In progress ticket
('t4444444-4444-4444-4444-444444444444', 'WST-20241113-0004', 'p3333333-3333-3333-3333-333333333333', 'c3333333-3333-3333-3333-333333333333', 'w3333333-3333-3333-3333-333333333333',
 'warranty_claim', 'medium', 'in_progress', 'Reception Desk LED Strip Light Not Working',
 'The LED strip light under the reception desk has stopped working. The area looks dark and unprofessional.',
 '2024-11-18 11:00:00+05:30', true),

-- Resolved tickets
('t5555555-5555-5555-5555-555555555555', 'WST-20241110-0005', 'p2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'w2222222-2222-2222-2222-222222222222',
 'maintenance', 'low', 'resolved', 'Wardrobe Door Hinge Loose in Room 205',
 'The wardrobe door in room 205 is not closing properly. The hinge appears to be loose.',
 '2024-11-12 15:00:00+05:30', true),

-- Non-warranty ticket
('t6666666-6666-6666-6666-666666666666', 'WST-20241117-0006', 'p1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', NULL,
 'other', 'low', 'open', 'Additional Power Outlet Required',
 'Need to install 2 additional power outlets in the breakout area for coffee machines and water dispenser.',
 '2024-11-25 10:00:00+05:30', false);

-- Update some tickets with scheduling and assignment info
-- Note: Replace these UUIDs with actual technician user IDs from your system
UPDATE service_tickets SET
    scheduled_at = '2024-11-19 09:00:00+05:30'
WHERE id = 't3333333-3333-3333-3333-333333333333';

UPDATE service_tickets SET
    started_at = '2024-11-18 11:30:00+05:30'
WHERE id = 't4444444-4444-4444-4444-444444444444';

UPDATE service_tickets SET
    resolved_at = '2024-11-12 16:30:00+05:30',
    resolution_notes = 'Tightened the hinge screws and aligned the door. Door is now closing smoothly. Tested multiple times to ensure proper operation.'
WHERE id = 't5555555-5555-5555-5555-555555555555';

-- Sample Ticket Logs
INSERT INTO ticket_logs (ticket_id, action, note, old_value, new_value) VALUES
('t3333333-3333-3333-3333-333333333333', 'status_changed', 'Ticket scheduled for urgent repair',
 '{"status": "open"}'::jsonb, '{"status": "scheduled"}'::jsonb),

('t4444444-4444-4444-4444-444444444444', 'status_changed', 'Technician started work on LED strip replacement',
 '{"status": "scheduled"}'::jsonb, '{"status": "in_progress"}'::jsonb),

('t5555555-5555-5555-5555-555555555555', 'status_changed', 'Hinge tightened and door aligned',
 '{"status": "in_progress"}'::jsonb, '{"status": "resolved"}'::jsonb);

-- Sample Ticket Parts
INSERT INTO ticket_parts (ticket_id, part_name, part_code, quantity, unit_cost, warranty_covered, notes) VALUES
('t4444444-4444-4444-4444-444444444444', 'LED Strip Light 5050 RGB', 'LED-5050-RGB-5M', 1, 450.00, true, 'Replaced faulty LED strip'),
('t4444444-4444-4444-4444-444444444444', 'LED Controller', 'LED-CTRL-RGB', 1, 200.00, true, 'Replaced controller as well'),
('t5555555-5555-5555-5555-555555555555', 'Hinge Screws M4', 'SCR-M4-20', 4, 5.00, true, 'Replacement screws for hinge'),
('t6666666-6666-6666-6666-666666666666', 'Power Outlet 3-Pin', 'PWR-OUT-3P', 2, 150.00, false, 'Additional outlets - charged to client');

-- Calculate costs for tickets based on parts
UPDATE service_tickets st
SET
    total_cost = (
        SELECT COALESCE(SUM(total_cost), 0)
        FROM ticket_parts tp
        WHERE tp.ticket_id = st.id
    ),
    client_cost = (
        SELECT COALESCE(SUM(total_cost), 0)
        FROM ticket_parts tp
        WHERE tp.ticket_id = st.id AND tp.warranty_covered = false
    );

-- Sample notification templates (these would be used by the notification system)
COMMENT ON TABLE notification_queue IS 'Queue for email and WhatsApp notifications. Process with external service or cron job.';

-- Add some sample notifications
INSERT INTO notification_queue (ticket_id, recipient_email, recipient_phone, notification_type, channel, subject, message, template_data) VALUES
('t1111111-1111-1111-1111-111111111111', 'rajesh@techinnovations.com', '+91-9876543210', 'ticket_created', 'email',
 'Service Ticket Created - WST-20241115-0001',
 'Dear Rajesh Kumar,

A new service ticket has been created for your project "Office Interior Complete Fit-out".

Ticket Number: WST-20241115-0001
Issue: False Ceiling Panel Sagging in Conference Room
Priority: High
Status: Open

Our team will review this and assign a technician shortly.

Thank you,
IVR INTERIORS Service Team',
 '{"ticket_number": "WST-20241115-0001", "client_name": "Rajesh Kumar", "project_name": "Office Interior Complete Fit-out", "issue_title": "False Ceiling Panel Sagging in Conference Room"}'::jsonb),

('t3333333-3333-3333-3333-333333333333', 'priya@greenvalley.com', '+91-9876543211', 'ticket_scheduled', 'whatsapp',
 'Service Visit Scheduled - WST-20241114-0003',
 'Hi Priya Sharma,

Your service ticket WST-20241114-0003 for water leakage has been scheduled.

Scheduled Date: Nov 19, 2024 at 9:00 AM
Technician will contact you before the visit.

IVR INTERIORS',
 '{"ticket_number": "WST-20241114-0003", "scheduled_date": "2024-11-19 09:00:00"}'::jsonb);
