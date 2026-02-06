-- ============================================
-- FIXES FOR LOGICAL ISSUES IN PROCEDURES AND TRIGGERS
-- ============================================

USE dbms_mini_project;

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

