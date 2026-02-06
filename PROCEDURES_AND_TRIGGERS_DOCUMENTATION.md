# Stored Procedures and Triggers - Complete Documentation

## Overview
This document explains all stored procedures, functions, and triggers in the Disaster Management System, including logical issues found and their fixes.

---

## 1. STORED FUNCTION: GetTotalDonationAmountForEvent

### Purpose
Calculates the total cash donations received for a specific disaster event.

### Syntax
```sql
SELECT GetTotalDonationAmountForEvent(event_id) AS total;
```

### Parameters
- `event_id_param` (INT): The ID of the disaster event

### Returns
- DECIMAL(12, 2): Total cash donation amount, or 0.00 if no cash donations

### How It Works
1. Takes an event ID as input parameter
2. Queries the DONATION table with filters:
   - `event_id = event_id_param`
   - `donation_type = 'cash'` (only counts monetary donations)
   - `status = 'received'` (only counts donations that have been received)
3. Sums all matching `amount` values
4. Returns 0.00 using COALESCE if no donations are found

### Example Usage
```sql
-- Get total cash donations for event 1
SELECT GetTotalDonationAmountForEvent(1) AS total_cash_donation;
-- Expected result based on sample data: $15,000.00
```

### Status
✅ **NO ISSUES** - Logic is correct

---

## 2. STORED PROCEDURE: GetActiveVolunteers

### Purpose
Retrieves a list of all active volunteers in the system.

### Syntax
```sql
CALL GetActiveVolunteers();
```

### Parameters
None

### Returns
Result set with columns:
- `person_id` (INT): Unique identifier for the volunteer
- `name` (VARCHAR): Full name of the volunteer
- `contact_info` (JSON): Contact information (phone, email, address)

### How It Works
1. Queries the PERSON table
2. Filters records where:
   - `person_type = 'volunteer'`
   - `status = 'active'`
3. Returns all matching volunteers

### Example Usage
```sql
CALL GetActiveVolunteers();
-- Returns volunteers who are currently active in the system
```

### Important Notes
- Only volunteers with status exactly 'active' are returned
- Volunteers with status 'inactive' or NULL will not be included
- Make sure to set volunteer status to 'active' when they're available for assignments

### Status
✅ **NO ISSUES** - Logic is correct, but ensure volunteers are properly marked as 'active' in your data

---

## 3. STORED PROCEDURE: AllocateResourceRequest

### Purpose
Automatically allocates available resources to fulfill pending resource requests.

### Syntax
```sql
CALL AllocateResourceRequest(request_id);
```

### Parameters
- `request_id_param` (INT): The ID of the resource request to allocate

### Returns
A result set with a single message column indicating the outcome:
- Success: "Resource allocated successfully. Request #X is now fulfilled..."
- Insufficient resources: "Resource type X not found in sufficient quantity..."
- Invalid request: "No pending request found with ID X..."

### How It Works
1. **Fetch Request Details**: 
   - Gets `quantity_needed` and `resource_type` from RESOURCE_REQUEST table
   - Only processes requests with status = 'pending'

2. **Find Available Resource**:
   - Searches RESOURCE table for matching `resource_type`
   - Looks for a resource with `quantity >= needed_qty`
   - Takes the first match (LIMIT 1)

3. **Perform Allocation** (if resource found):
   - Starts a database transaction for data consistency
   - Reduces the resource quantity: `quantity = quantity - needed_qty`
   - Updates request status to 'fulfilled' (**FIXED**)
   - Sets the fulfilled_date to current timestamp (**FIXED**)
   - Commits the transaction

4. **Error Handling**:
   - Returns appropriate messages if request not found or insufficient resources

### Original Issue Found
❌ **CRITICAL LOGICAL ERROR**: 
- Original procedure set status to 'approved' instead of 'fulfilled'
- Did not set the `fulfilled_date` timestamp
- Since the procedure actually allocates the resource, the request should be marked as fully 'fulfilled'

### Fixed Version
✅ The fixed version in `fixes.sql`:
- Sets status to 'fulfilled'
- Records the timestamp in `fulfilled_date`
- Provides more descriptive success messages

### Example Usage
```sql
-- Allocate resources for request #6
CALL AllocateResourceRequest(6);

-- Verify the allocation
SELECT request_id, status, fulfilled_date, quantity_needed 
FROM RESOURCE_REQUEST WHERE request_id = 6;

-- Check remaining resource quantity
SELECT resource_id, name, quantity FROM RESOURCE WHERE resource_id = 1;
```

### Transaction Safety
This procedure uses transactions to ensure:
- Either both updates succeed (resource quantity reduced AND request fulfilled)
- Or both updates fail (no partial changes)
- Prevents data inconsistency

---

## 4. TRIGGER: before_resource_request_update_quantity

### Purpose
Prevents unauthorized reduction of quantity_needed in resource requests.

### Type
BEFORE UPDATE trigger on RESOURCE_REQUEST table

### When It Fires
Executes before any UPDATE operation on the RESOURCE_REQUEST table

### How It Works
1. Compares NEW.quantity_needed with OLD.quantity_needed
2. If NEW < OLD (quantity is being reduced):
   - Raises SQLSTATE '45000' error
   - Prevents the UPDATE from executing
   - Returns error message

### Original Logic Issue
⚠️ **OVERLY RESTRICTIVE**:
- Prevented ALL quantity reductions, even for pending requests
- Legitimate use cases blocked:
  - Correcting data entry errors
  - Adjusting pending requests before approval
  - Partial fulfillment scenarios

### Improved Version
✅ The fixed version in `fixes.sql`:
- Only prevents reductions for 'approved' or 'fulfilled' requests
- Allows quantity changes for 'pending' or 'cancelled' requests
- More flexible while still protecting completed allocations

```sql
-- Original: Blocks all reductions
IF NEW.quantity_needed < OLD.quantity_needed THEN
    SIGNAL SQLSTATE '45000' ...
END IF;

-- Fixed: Only blocks reductions for processed requests
IF NEW.quantity_needed < OLD.quantity_needed 
   AND OLD.status IN ('fulfilled', 'approved') THEN
    SIGNAL SQLSTATE '45000' ...
END IF;
```

### Example Scenarios

**Blocked (Correct Behavior):**
```sql
-- Try to reduce quantity for fulfilled request (should fail)
UPDATE RESOURCE_REQUEST 
SET quantity_needed = 100 
WHERE request_id = 3 AND status = 'fulfilled';
-- Error: Cannot reduce quantity for fulfilled requests
```

**Allowed (Improved Behavior):**
```sql
-- Reduce quantity for pending request (should succeed with fixed version)
UPDATE RESOURCE_REQUEST 
SET quantity_needed = 150 
WHERE request_id = 1 AND status = 'pending';
-- Success: Pending requests can be adjusted
```

---

## 5. TRIGGER: after_activity_log_insert_update_status

### Purpose
Automatically reactivates disaster events when new alerts or reports are logged, indicating the situation has worsened or needs attention.

### Type
AFTER INSERT trigger on ACTIVITY_LOG table

### When It Fires
Executes after any INSERT operation on the ACTIVITY_LOG table

### How It Works
1. **Check Activity Type**: 
   - Only triggers for activity_type = 'alert' OR 'report'
   - Ignores other activity types (assignment, communication, transport, feedback)

2. **Get Current Event Status**:
   - Retrieves the current status of the associated disaster event

3. **Update Event Status** (Original Logic):
   - If status = 'contained' OR 'recovery': Change to 'active'
   - If status = 'closed': Do nothing (**ISSUE**)

4. **Update Event Status** (Fixed Logic):
   - If status = 'contained' OR 'recovery': Change to 'active'
   - If status = 'closed' AND priority = 'critical': Change to 'active' (**NEW**)

### Original Logic Issue
❌ **INCOMPLETE LOGIC**:
- Did not handle 'closed' events at all
- A closed event with a new critical alert should potentially be reopened
- Real-world scenario: Closed earthquake event + aftershock alert = should reopen

### Improved Version
✅ The fixed version in `fixes.sql`:
- Reopens 'closed' events ONLY for critical priority alerts/reports
- Preserves closed status for non-critical activities
- More realistic disaster management logic

```sql
-- Original: Ignores closed events
IF current_event_status IN ('contained', 'recovery') THEN
    UPDATE DISASTER_EVENT SET status = 'active' WHERE event_id = NEW.event_id;
END IF;

-- Fixed: Also handles critical alerts on closed events
IF current_event_status IN ('contained', 'recovery') THEN
    UPDATE DISASTER_EVENT SET status = 'active' WHERE event_id = NEW.event_id;
ELSEIF current_event_status = 'closed' AND NEW.priority = 'critical' THEN
    UPDATE DISASTER_EVENT SET status = 'active' WHERE event_id = NEW.event_id;
END IF;
```

### Example Scenarios

**Scenario 1: Contained Event + New Alert**
```sql
-- Event is currently contained
UPDATE DISASTER_EVENT SET status = 'contained' WHERE event_id = 3;

-- New alert is logged
INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status)
VALUES (3, 2, 'alert', 'Situation deteriorating', 'high', 'pending');

-- Result: Event automatically reactivated to 'active'
```

**Scenario 2: Closed Event + Critical Alert**
```sql
-- Event is closed
UPDATE DISASTER_EVENT SET status = 'closed' WHERE event_id = 3;

-- Critical alert is logged (e.g., aftershock)
INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status)
VALUES (3, 2, 'alert', 'Major aftershock detected!', 'critical', 'pending');

-- Result (with fix): Event reopened to 'active'
-- Result (without fix): Event remains 'closed' (WRONG!)
```

**Scenario 3: Closed Event + Non-Critical Report**
```sql
-- Event is closed
UPDATE DISASTER_EVENT SET status = 'closed' WHERE event_id = 3;

-- Regular report logged
INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status)
VALUES (3, 2, 'report', 'Routine damage assessment', 'low', 'completed');

-- Result: Event remains 'closed' (correct - no need to reopen for routine reports)
```

---

## Summary of Issues and Fixes

| Component | Issue Severity | Problem | Fix Status |
|-----------|---------------|---------|------------|
| GetTotalDonationAmountForEvent | ✅ None | Working correctly | No fix needed |
| GetActiveVolunteers | ✅ None | Working correctly | No fix needed |
| AllocateResourceRequest | ❌ Critical | Marked as 'approved' instead of 'fulfilled', missing timestamp | ✅ Fixed in fixes.sql |
| before_resource_request_update_quantity | ⚠️ Moderate | Too restrictive, blocks valid updates | ✅ Improved in fixes.sql |
| after_activity_log_insert_update_status | ❌ Significant | Doesn't handle closed events with critical alerts | ✅ Fixed in fixes.sql |

---

## How to Apply the Fixes

1. **Backup your database first:**
   ```sql
   mysqldump -u root -p dbms_mini_project > backup.sql
   ```

2. **Run the fixes:**
   ```sql
   source fixes.sql;
   -- OR
   mysql -u root -p dbms_mini_project < fixes.sql
   ```

3. **Test the procedures:**
   ```sql
   -- Test AllocateResourceRequest
   CALL AllocateResourceRequest(6);
   
   -- Test trigger by inserting critical alert
   INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status)
   VALUES (3, 2, 'alert', 'Test critical alert', 'critical', 'pending');
   ```

---

## Testing Checklist

- [ ] Backup database before applying fixes
- [ ] Run fixes.sql to update procedures and triggers
- [ ] Test AllocateResourceRequest with valid request ID
- [ ] Verify request marked as 'fulfilled' with timestamp
- [ ] Verify resource quantity reduced correctly
- [ ] Test trigger with contained event + alert
- [ ] Test trigger with closed event + critical alert
- [ ] Test trigger with closed event + non-critical report
- [ ] Verify quantity reduction trigger allows pending request changes
- [ ] Verify quantity reduction trigger blocks fulfilled request changes

