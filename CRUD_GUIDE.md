# CRUD Operations Guide - Disaster Management System

## ✅ Completed Updates

### Backend Updates (server.js)
Added POST endpoints for:
- ✅ `/api/resources` - Create new resources with location linking
- ✅ `/api/resource-requests` - Create requests linked to events and users
- ✅ `/api/donations` - Record donations linked to events

### Frontend Components Created

#### 1. Modal Component (`Modal.jsx`)
- Reusable modal wrapper for all forms
- Click outside to close
- Proper styling and transitions

#### 2. Form Components with Foreign Key Dropdowns

**EventForm.jsx**
- Fields: name, event_type, status, start_time, end_time, severity_level, description
- Foreign Key: `location_id` (dropdown of all locations)
- Shows location name and type in dropdown

**ResourceForm.jsx**
- Fields: name, resource_type, quantity, unit, expiry_date
- Foreign Key: `location_id` (dropdown of all locations)
- Validation for numeric quantity

**ResourceRequestForm.jsx**
- Fields: resource_type, quantity_needed, priority
- Foreign Keys:
  - `event_id` (dropdown of all disaster events)
  - `requested_by` (dropdown of all users with their roles)

**AgencyForm.jsx**
- Fields: agency_name, agency_type
- Foreign Key: `parent_agency_id` (dropdown of existing agencies for hierarchy)
- Shows "None" option for top-level agencies

**UserForm.jsx**
- Fields: name, email, role
- Foreign Key: `agency_id` (dropdown of all agencies)
- Email validation built-in

**DonationForm.jsx**
- Fields: donor_name, donation_type, amount
- Foreign Key: `event_id` (optional dropdown of events)
- Amount accepts decimal values

### Updated Components

**GenericDataTable.jsx**
- Added `FormComponent` prop
- Integrated Modal for create forms
- Auto-refresh table after successful creation

**DisasterEvents.jsx**
- Integrated EventForm in modal
- "Create New Event" button functional

**App.jsx**
- Connected all form components to their respective pages
- All "Create New" buttons now working

## 🎯 How It Works

### Creating New Records

1. **Navigate to any section** (Events, Resources, Requests, etc.)
2. **Click "Create New" button** in the top right
3. **Modal opens** with the appropriate form
4. **Fill in required fields** (marked with *)
5. **Select foreign keys from dropdowns**:
   - Locations: Shows "Name (Type)"
   - Events: Shows "Name (Status)"
   - Users: Shows "Name (Role)"
   - Agencies: Shows "Name (Type)"
6. **Click "Create"** button
7. **Modal closes** and table refreshes automatically

### Foreign Key Dropdowns

All dropdowns automatically fetch and display:
- **Current available options** from the database
- **User-friendly labels** (e.g., "Metro Flood (active)" instead of just event_id)
- **Optional fields** show "Select..." or "None" as first option
- **Required fields** enforce selection before submission

### Form Validation

- **Required fields** marked with asterisk (*)
- **Email fields** validate format
- **Number fields** enforce numeric input with min/max
- **Date/DateTime fields** use native browser pickers
- **Dropdown fields** prevent invalid selections
- **Error messages** display at top of form if creation fails

## 📋 Working Pages

| Page | Create Button | Form Component | Foreign Keys |
|------|---------------|----------------|--------------|
| Disaster Events | ✅ Working | EventForm | location_id |
| Resources | ✅ Working | ResourceForm | location_id |
| Resource Requests | ✅ Working | ResourceRequestForm | event_id, requested_by |
| Donations | ✅ Working | DonationForm | event_id (optional) |
| Agencies | ✅ Working | AgencyForm | parent_agency_id |
| Users | ✅ Working | UserForm | agency_id |
| People | ⚠️ No form yet | - | - |
| Locations | ⚠️ No form yet | - | - |
| Activity Logs | ⚠️ Read-only | - | - |

## 🚀 Testing the Features

1. **Start Backend**: `cd backend && npm run dev`
2. **Start Frontend**: `cd frontend && npm run dev`
3. **Navigate to http://localhost:5173**
4. **Test Creating an Event**:
   - Go to "Disaster Events"
   - Click "Create New Event"
   - Fill form and select a location
   - Submit and verify it appears in the table
5. **Test Creating a Request**:
   - Go to "Resource Requests"
   - Click "Create New"
   - Select an event and user from dropdowns
   - Submit and verify

## 🔧 Database Schema Reference

All forms respect the actual database schema:
- ENUM fields show exact values from database
- Foreign keys properly link to referenced tables
- Required fields match NOT NULL constraints
- Data types match (VARCHAR, INT, DECIMAL, DATE, etc.)

## 💡 Next Steps (Optional)

To add forms for remaining entities:
1. Create `PersonForm.jsx` and `LocationForm.jsx`
2. Add them to App.jsx imports
3. Pass FormComponent prop in respective GenericDataTable calls
4. Create POST endpoints in backend if missing

All patterns are consistent - follow existing form structure!
