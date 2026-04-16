-- Insert agencies
INSERT INTO AGENCY (agency_name, parent_agency_id, agency_type) VALUES
('Global Relief Org', NULL, 'ngo'),
('Local Government', NULL, 'government'),
('Health Aid Group', 1, 'ngo'),
('Emergency Services', 2, 'government'),
('Community Volunteers', NULL, 'private');

-- Insert users
INSERT INTO USER (email, name, role, agency_id) VALUES
('admin@globalrelief.org', 'Admin User', 'admin', 1),
('john.doe@localgov.gov', 'John Doe', 'coordinator', 2),
('jane.volunteer@healthaid.org', 'Jane Volunteer', 'volunteer', 3),
('mike.emergency@services.gov', 'Mike Emergency', 'coordinator', 4),
('lucy.volunteer@community.org', 'Lucy Volunteer', 'volunteer', 5);

-- Insert locations (hierarchical)
INSERT INTO LOCATION (name, type, parent_location_id, latitude, longitude) VALUES
('Countryland', 'country', NULL, 10.0000000, 20.0000000),
('Stateville', 'state', 1, 11.5000000, 21.5000000),
('Cityplace', 'city', 2, 12.1000000, 22.1000000),
('District Nine', 'district', 3, 12.1500000, 22.1300000),
('Westside Area', 'area', 4, 12.1550000, 22.1350000);

-- Insert disaster events (FIXED: Removed leading ID number)
INSERT INTO DISASTER_EVENT (name, event_type, status, start_time, severity_level, location_id, description) VALUES
('Cityplace Flood 2025', 'flood', 'active', '2025-10-15 08:00:00', 'high', 3, 'Severe flooding in the city area.'),
('Stateville Fire 2025', 'fire', 'active', '2025-09-20 14:00:00', 'medium', 2, 'Forest fire near the state border.'),
('Countryland Earthquake', 'earthquake', 'recovery', '2025-08-01 10:00:00', 'critical', 1, 'Major earthquake shaking the region.'), -- Event_id 3. Target for Trigger 2
('Westside Pandemic', 'pandemic', 'active', '2025-07-01 00:00:00', 'high', 5, 'Rapid spread of viral infection.'),
('District Nine Flood', 'flood', 'contained', '2025-06-15 07:00:00', 'low', 4, 'Localized flooding with minor damages.');

-- Insert persons (FIXED: Removed leading ID number)
INSERT INTO PERSON (name, person_type, contact_info, status, family_name, blood_type) VALUES
('Alice Victim', 'victim', '{"phone":"1234567890"}', 'injured', 'Smith', 'A+'),
('Bob Volunteer', 'volunteer', '{"email":"bob.volunteer@example.com"}', 'active', NULL, NULL), -- Person_id 2. Target for Procedure 1
('Charlie Donor', 'donor', '{"email":"charlie.donor@example.com"}', NULL, NULL, NULL),
('Diana Contact', 'contact', '{"phone":"0987654321"}', 'safe', 'Miller', 'B-'),
('Ethan Volunteer', 'volunteer', '{"email":"ethan.v@example.com"}', 'inactive', NULL, NULL);

-- Insert resources (FIXED: Removed leading ID number)
INSERT INTO RESOURCE (name, resource_type, location_id, quantity, unit, expiry_date) VALUES
('Bottled Water', 'water', 3, 1000, 'liters', '2025-12-31'), -- Resource_id 1. Sufficient for Request 6
('First Aid Kit', 'medicine', 3, 100, 'pieces', '2026-01-31'),
('Emergency Food Pack', 'food', 2, 500, 'packs', '2025-11-30'),
('Temporary Shelter', 'shelter', 5, 50, 'units', NULL),
('Medical Masks', 'equipment', 4, 2000, 'pieces', '2025-10-31');

-- Insert resource requests
INSERT INTO RESOURCE_REQUEST (event_id, resource_type, quantity_needed, priority, status, requested_by) VALUES
(1, 'water', 500, 'high', 'pending', 2),
(2, 'food', 300, 'medium', 'approved', 4),
(3, 'medicine', 150, 'critical', 'fulfilled', 1),
(4, 'equipment', 1000, 'high', 'pending', 5),
(5, 'shelter', 20, 'low', 'fulfilled', 3),
(3, 'water', 250, 'medium', 'pending', 2); -- Request_id 6. Target for Procedure 2

-- Insert donations (FIXED: Removed leading ID number)
INSERT INTO DONATION (donor_name, donation_type, amount, event_id, status) VALUES
('Charlie Donor', 'cash', 10000.00, 1, 'received'), -- $10k cash for Event 1
('Local Business', 'in_kind', 5000.00, 2, 'allocated'),
('Pharma Inc.', 'services', 0.00, 3, 'used'),
('Health NGO', 'equipment', 2000.00, 4, 'received'),
('Anonymous', 'cash', 1500.00, 5, 'received'),
('Big Corp', 'cash', 5000.00, 1, 'received'); -- Total cash for Event 1 is $15,000

-- Insert activity logs (No fix needed, correct columns used)
INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status) VALUES
(1, 2, 'assignment', 'Coordinator assigned to flood relief.', 'high', 'in_progress'),
(2, 4, 'communication', 'Fire alert notification sent.', 'medium', 'completed'),
(3, 1, 'report', 'Earthquake severity report logged.', 'high', 'completed'),
(4, 5, 'feedback', 'Pandemic response feedback collected.', 'medium', 'pending'),
(5, 3, 'alert', 'Flood warning issued for district.', 'low', 'completed');
