show databases;

DROP DATABASE IF EXISTS ooad_mini_project;

create database IF NOT exists ooad_mini_project;

use ooad_mini_project;

---
-- TABLE CREATION
---

-- 1. Create AGENCY first, without parent_agency_id FK
CREATE TABLE AGENCY (
    agency_id INT AUTO_INCREMENT PRIMARY KEY,
    agency_name VARCHAR(255) NOT NULL,
    parent_agency_id INT,
    agency_type ENUM('government', 'ngo', 'private', 'international') NOT NULL
);

-- 2. Create USER without agency_id FK for now
CREATE TABLE USER (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('admin', 'coordinator', 'volunteer', 'agency_rep') NOT NULL,
    agency_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- 3. Create LOCATION without parent_location_id FK for now
CREATE TABLE LOCATION (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('country', 'state', 'city', 'district', 'area') NOT NULL,
    parent_location_id INT,
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7)
);

-- 4. Create DISASTER_EVENT without FK for location_id
CREATE TABLE DISASTER_EVENT (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    event_type ENUM('earthquake', 'flood', 'hurricane', 'fire', 'pandemic', 'other') NOT NULL,
    status ENUM('active', 'contained', 'recovery', 'closed') NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NULL,
    location_id INT,
    severity_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    description TEXT
);

-- 5. Create PERSON table
CREATE TABLE PERSON (
    person_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    person_type ENUM('victim', 'volunteer', 'donor', 'contact') NOT NULL,
    contact_info JSON,
    status VARCHAR(100),
    family_name VARCHAR(255),
    blood_type ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    skills JSON,
    availability JSON
);

-- 6. Create RESOURCE without FK for location_id
CREATE TABLE RESOURCE (
    resource_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    resource_type ENUM('food', 'water', 'medicine', 'shelter', 'equipment', 'transport') NOT NULL,
    location_id INT,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    expiry_date DATE
);

-- 7. Create RESOURCE_REQUEST without FKs
CREATE TABLE RESOURCE_REQUEST (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT,
    resource_type ENUM('food', 'water', 'medicine', 'shelter', 'equipment', 'transport') NOT NULL,
    quantity_needed DECIMAL(10, 2) NOT NULL,
    priority ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    status ENUM('pending', 'approved', 'fulfilled', 'cancelled') NOT NULL,
    requested_by INT,
    fulfilled_date TIMESTAMP NULL
);

-- 8. Create DONATION without FK for event_id
CREATE TABLE DONATION (
    donation_id INT AUTO_INCREMENT PRIMARY KEY,
    donor_name VARCHAR(255) NOT NULL,
    donation_type ENUM('cash', 'in_kind', 'services', 'equipment') NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    event_id INT,
    status ENUM('received', 'allocated', 'used') NOT NULL,
    date_received TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    amount_used DECIMAL(12, 2) DEFAULT 0
);

-- 9. Create ACTIVITY_LOG without FKs
CREATE TABLE ACTIVITY_LOG (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT,
    person_id INT,
    activity_type ENUM('alert', 'assignment', 'communication', 'transport', 'feedback', 'report') NOT NULL,
    description TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    priority ENUM('low', 'medium', 'high', 'critical'),
    status ENUM('pending', 'in_progress', 'completed', 'cancelled')
);

---
-- FOREIGN KEY CONSTRAINTS
---

ALTER TABLE AGENCY
ADD CONSTRAINT fk_agency_parent FOREIGN KEY (parent_agency_id) REFERENCES AGENCY(agency_id);

ALTER TABLE USER
ADD CONSTRAINT fk_user_agency FOREIGN KEY (agency_id) REFERENCES AGENCY(agency_id);

ALTER TABLE LOCATION
ADD CONSTRAINT fk_location_parent FOREIGN KEY (parent_location_id) REFERENCES LOCATION(location_id);

ALTER TABLE DISASTER_EVENT
ADD CONSTRAINT fk_event_location FOREIGN KEY (location_id) REFERENCES LOCATION(location_id);

ALTER TABLE RESOURCE
ADD CONSTRAINT fk_resource_location FOREIGN KEY (location_id) REFERENCES LOCATION(location_id);

ALTER TABLE RESOURCE_REQUEST
ADD CONSTRAINT fk_request_event FOREIGN KEY (event_id) REFERENCES DISASTER_EVENT(event_id);

ALTER TABLE RESOURCE_REQUEST
ADD CONSTRAINT fk_request_user FOREIGN KEY (requested_by) REFERENCES USER(user_id);

ALTER TABLE DONATION
ADD CONSTRAINT fk_donation_event FOREIGN KEY (event_id) REFERENCES DISASTER_EVENT(event_id);

ALTER TABLE ACTIVITY_LOG
ADD CONSTRAINT fk_activity_event FOREIGN KEY (event_id) REFERENCES DISASTER_EVENT(event_id);

ALTER TABLE ACTIVITY_LOG
ADD CONSTRAINT fk_activity_person FOREIGN KEY (person_id) REFERENCES PERSON(person_id);

---
-- STORED FUNCTIONS (1)
---

-- Function 1: GetTotalDonationAmountForEvent
DELIMITER //

CREATE FUNCTION GetTotalDonationAmountForEvent(event_id_param INT)
RETURNS DECIMAL(12, 2)
READS SQL DATA
BEGIN
    DECLARE total_cash_donation DECIMAL(12, 2);

    SELECT
        SUM(amount)
    INTO
        total_cash_donation
    FROM
        DONATION
    WHERE
        event_id = event_id_param AND donation_type = 'cash' AND status = 'received';

    RETURN COALESCE(total_cash_donation, 0.00);
END //

DELIMITER ;

---
-- STORED PROCEDURES (2)
---

-- Procedure 1: GetActiveVolunteers
DELIMITER //

CREATE PROCEDURE GetActiveVolunteers()
BEGIN
    SELECT
        person_id,
        name,
        contact_info
    FROM
        PERSON
    WHERE
        person_type = 'volunteer' AND status = 'active';
END //

DELIMITER ;

-- Procedure 2: AllocateResourceRequest
DELIMITER //

CREATE PROCEDURE AllocateResourceRequest(IN request_id_param INT)
BEGIN
    DECLARE needed_qty DECIMAL(10, 2);
    DECLARE resource_type_param ENUM('food', 'water', 'medicine', 'shelter', 'equipment', 'transport');
    DECLARE available_resource_id INT;
    DECLARE available_qty DECIMAL(10, 2);

    -- 1. Get request details
    SELECT
        quantity_needed, resource_type
    INTO
        needed_qty, resource_type_param
    FROM
        RESOURCE_REQUEST
    WHERE
        request_id = request_id_param AND status = 'pending';

    -- Check if a pending request was found
    IF needed_qty IS NOT NULL THEN
        -- 2. Find a matching resource with sufficient quantity
        SELECT
            resource_id, quantity
        INTO
            available_resource_id, available_qty
        FROM
            RESOURCE
        WHERE
            resource_type = resource_type_param AND quantity >= needed_qty
        LIMIT 1;

        -- 3. If resource found, perform allocation
        IF available_resource_id IS NOT NULL THEN
            START TRANSACTION;

            -- a. Update Resource quantity
            UPDATE RESOURCE
            SET quantity = quantity - needed_qty
            WHERE resource_id = available_resource_id;

            -- b. Update Request status
            UPDATE RESOURCE_REQUEST
            SET status = 'approved'
            WHERE request_id = request_id_param;

            COMMIT;

            SELECT 'Resource allocated and request approved.' AS Result;
        ELSE
            SELECT CONCAT('Resource type ', resource_type_param, ' not found in sufficient quantity (', needed_qty, ').') AS Result;
        END IF;
    ELSE
        SELECT 'Pending request not found for the given ID.' AS Result;
    END IF;
END //

DELIMITER ;

---
-- TRIGGERS (2)
---

-- Trigger 1: before_resource_request_update_quantity
DELIMITER //

CREATE TRIGGER before_resource_request_update_quantity
BEFORE UPDATE ON RESOURCE_REQUEST
FOR EACH ROW
BEGIN
    -- Check if the quantity_needed is being reduced
    IF NEW.quantity_needed < OLD.quantity_needed THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot reduce the quantity_needed for an existing resource request.';
    END IF;
END //

DELIMITER ;


-- Trigger 2: after_activity_log_insert_update_status
DELIMITER //

CREATE TRIGGER after_activity_log_insert_update_status
AFTER INSERT ON ACTIVITY_LOG
FOR EACH ROW
BEGIN
    DECLARE current_event_status ENUM('active', 'contained', 'recovery', 'closed');

    -- Check if the activity is an 'alert' or 'report'
    IF NEW.activity_type IN ('alert', 'report') THEN
        -- Get the current status of the disaster event
        SELECT status INTO current_event_status
        FROM DISASTER_EVENT
        WHERE event_id = NEW.event_id;

        -- If the status is not 'active' and not 'closed', update it to 'active'
        IF current_event_status IN ('contained', 'recovery') THEN
            UPDATE DISASTER_EVENT
            SET status = 'active'
            WHERE event_id = NEW.event_id;
        END IF;
    END IF;
END //

DELIMITER ;
-- ============================================
-- FIXES FOR LOGICAL ISSUES IN PROCEDURES AND TRIGGERS
-- ============================================

USE ooad_mini_project;

-- ============================================
-- FIX 1: AllocateResourceRequest Procedure
-- ============================================
-- ISSUE: Should mark request as 'fulfilled' with timestamp, not just 'approved'
-- The procedure actually allocates the resource, so status should be 'fulfilled'

DROP PROCEDURE IF EXISTS AllocateResourceRequest;

DELIMITER //

CREATE PROCEDURE AllocateResourceRequest(IN request_id_param INT)
BEGIN
    DECLARE needed_qty DECIMAL(10, 2);
    DECLARE resource_type_param ENUM('food', 'water', 'medicine', 'shelter', 'equipment', 'transport');
    DECLARE available_resource_id INT;
    DECLARE available_qty DECIMAL(10, 2);

    -- 1. Get request details
    SELECT
        quantity_needed, resource_type
    INTO
        needed_qty, resource_type_param
    FROM
        RESOURCE_REQUEST
    WHERE
        request_id = request_id_param AND status = 'pending';

    -- Check if a pending request was found
    IF needed_qty IS NOT NULL THEN
        -- 2. Find a matching resource with sufficient quantity
        SELECT
            resource_id, quantity
        INTO
            available_resource_id, available_qty
        FROM
            RESOURCE
        WHERE
            resource_type = resource_type_param AND quantity >= needed_qty
        LIMIT 1;

        -- 3. If resource found, perform allocation
        IF available_resource_id IS NOT NULL THEN
            START TRANSACTION;

            -- a. Update Resource quantity
            UPDATE RESOURCE
            SET quantity = quantity - needed_qty
            WHERE resource_id = available_resource_id;

            -- b. Update Request status to 'fulfilled' with timestamp (FIXED)
            UPDATE RESOURCE_REQUEST
            SET status = 'fulfilled', fulfilled_date = CURRENT_TIMESTAMP
            WHERE request_id = request_id_param;

            COMMIT;

            SELECT CONCAT('Resource allocated successfully. Request #', request_id_param, ' is now fulfilled. Resource ID: ', available_resource_id, ', Quantity allocated: ', needed_qty) AS Result;
        ELSE
            SELECT CONCAT('Resource type "', resource_type_param, '" not found in sufficient quantity. Needed: ', needed_qty, ', but insufficient stock available.') AS Result;
        END IF;
    ELSE
        SELECT CONCAT('No pending request found with ID ', request_id_param, '. Request may already be processed or does not exist.') AS Result;
    END IF;
END //

DELIMITER ;

-- ============================================
-- FIX 2: after_activity_log_insert_update_status Trigger
-- ============================================
-- ISSUE: Doesn't handle critical alerts properly
-- Should also reactivate 'closed' events if critical alerts come in

DROP TRIGGER IF EXISTS after_activity_log_insert_update_status;

DELIMITER //

CREATE TRIGGER after_activity_log_insert_update_status
AFTER INSERT ON ACTIVITY_LOG
FOR EACH ROW
BEGIN
    DECLARE current_event_status ENUM('active', 'contained', 'recovery', 'closed');

    -- Check if the activity is an 'alert' or 'report'
    IF NEW.activity_type IN ('alert', 'report') THEN
        -- Get the current status of the disaster event
        SELECT status INTO current_event_status
        FROM DISASTER_EVENT
        WHERE event_id = NEW.event_id;

        -- IMPROVED LOGIC:
        -- 1. If event is 'contained' or 'recovery', reactivate to 'active'
        -- 2. If event is 'closed' but this is a CRITICAL priority alert/report, reactivate to 'active'
        IF current_event_status IN ('contained', 'recovery') THEN
            UPDATE DISASTER_EVENT
            SET status = 'active'
            WHERE event_id = NEW.event_id;
        ELSEIF current_event_status = 'closed' AND NEW.priority = 'critical' THEN
            -- Only reopen closed events for critical priority alerts/reports
            UPDATE DISASTER_EVENT
            SET status = 'active'
            WHERE event_id = NEW.event_id;
        END IF;
    END IF;
END //

DELIMITER ;

-- ============================================
-- OPTIONAL FIX 3: Make the quantity trigger more flexible
-- ============================================
-- Current trigger prevents ALL quantity reductions
-- Alternative: Only prevent reductions if request is already fulfilled

DROP TRIGGER IF EXISTS before_resource_request_update_quantity;

DELIMITER //

CREATE TRIGGER before_resource_request_update_quantity
BEFORE UPDATE ON RESOURCE_REQUEST
FOR EACH ROW
BEGIN
    -- Only prevent quantity reduction for fulfilled or approved requests
    -- Allow quantity changes for pending or cancelled requests
    IF NEW.quantity_needed < OLD.quantity_needed 
       AND OLD.status IN ('fulfilled', 'approved') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot reduce the quantity_needed for approved or fulfilled resource requests.';
    END IF;
END //

DELIMITER ;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Test the fixed AllocateResourceRequest procedure
-- This should allocate water to request #6 and mark it as 'fulfilled'
CALL AllocateResourceRequest(6);

-- Verify the request was marked as fulfilled with timestamp
SELECT request_id, status, fulfilled_date, quantity_needed, resource_type
FROM RESOURCE_REQUEST
WHERE request_id = 6;

-- Verify the resource quantity was reduced
SELECT resource_id, name, resource_type, quantity
FROM RESOURCE
WHERE resource_id = 1;

-- Test the improved trigger with a critical alert on event #3
-- First check current status
SELECT event_id, name, status FROM DISASTER_EVENT WHERE event_id = 3;

-- If you want to test the trigger, you can:
-- 1. Manually set event to 'closed'
-- UPDATE DISASTER_EVENT SET status = 'closed' WHERE event_id = 3;

-- 2. Insert a critical alert (should reactivate even if closed)
-- INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status) 
-- VALUES (3, 2, 'alert', 'Critical aftershock detected!', 'critical', 'pending');

-- 3. Verify it was reactivated
-- SELECT event_id, name, status FROM DISASTER_EVENT WHERE event_id = 3;

