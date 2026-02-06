# Disaster Management and Relief Coordination System

A full-stack web application for managing disaster events, resources, donations, and volunteer coordination — built with **React**, **Node.js (Express 5)**, and **MySQL**.

![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Documentation](#documentation)
- [License](#license)

---

## Features

### Dashboard
- Real-time statistics: active events, pending requests, active volunteers, and total donations
- Quick-action buttons for common operations

### Full CRUD Data Management
| Entity             | Create | Read | Update | Delete |
|--------------------|:------:|:----:|:------:|:------:|
| Disaster Events    | ✅     | ✅   | ✅     | —      |
| Resources          | ✅     | ✅   | ✅     | ✅     |
| Resource Requests  | ✅     | ✅   | ✅     | —      |
| Donations          | ✅     | ✅   | ✅     | —      |
| People             | ✅     | ✅   | ✅     | ✅     |
| Agencies           | ✅     | ✅   | —      | —      |
| Users              | ✅     | ✅   | ✅     | ✅     |
| Locations          | ✅     | ✅   | ✅     | ✅     |
| Activity Logs      | ✅     | ✅   | ✅     | —      |

### Database-Level Features
- **Stored Function** — `GetTotalDonationAmountForEvent()`: calculates total cash donations for an event
- **Stored Procedure** — `GetActiveVolunteers()`: retrieves all active volunteers
- **Stored Procedure** — `AllocateResourceRequest()`: transactionally allocates resources to pending requests
- **Trigger** — `before_resource_request_update_quantity`: prevents reducing `quantity_needed` on existing requests
- **Trigger** — `after_activity_log_insert_update_status`: auto-reactivates events when alert/report activities are logged
- **Foreign Key Constraints** across all tables for referential integrity

### Frontend
- Reusable `GenericDataTable` component with column configuration, inline status badges, and modal forms
- Dedicated form components for every entity with foreign-key dropdown lookups
- Sidebar navigation, loading spinners, and error handling
- Legacy Functions page for testing stored procedures/functions directly

---

## Tech Stack

| Layer        | Technology                                          |
|--------------|-----------------------------------------------------|
| **Frontend** | React 18, React Router 6, Vite, Tailwind CSS, Axios |
| **Backend**  | Node.js, Express 5, MySQL2 (promise API)             |
| **Database** | MySQL — stored procedures, functions, triggers       |
| **Tooling**  | ESLint, PostCSS, Autoprefixer, Nodemon               |

---

## Project Structure

```
├── backend/
│   ├── server.js              # Express API server (all routes)
│   ├── package.json
│   └── .env                   # Environment configuration
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Root component with tab-based routing
│   │   ├── main.jsx           # Entry point
│   │   ├── index.css          # Tailwind + global styles
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── GenericDataTable.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   └── forms/
│   │   │       ├── AgencyForm.jsx
│   │   │       ├── UserForm.jsx
│   │   │       ├── LocationForm.jsx
│   │   │       ├── EventForm.jsx
│   │   │       ├── ResourceForm.jsx
│   │   │       ├── ResourceRequestForm.jsx
│   │   │       ├── DonationForm.jsx
│   │   │       ├── PersonForm.jsx
│   │   │       └── ActivityLogForm.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── DisasterEvents.jsx
│   │   │   └── LegacyFunctions.jsx
│   │   └── services/
│   │       └── api.js          # Axios client with interceptors
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── setup.sql                   # Database schema, FKs, functions, procedures, triggers
├── add data.sql                # Sample seed data
├── fixes.sql                   # Patch fixes for stored procedures
├── tests.sql                   # SQL test queries
├── CRUD_GUIDE.md               # CRUD operations documentation
├── PROCEDURES_AND_TRIGGERS_DOCUMENTATION.md
├── disaster_response_er_diagram.svg
├── relational-schema-diagrame.drawio
└── LICENSE
```

---

## Prerequisites

- **Node.js** v16+ 
- **MySQL Server** 8.0+
- **Git**

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Kartik-MRK/Disaster-Management-and-Relief-Coordination-System-.git
cd Disaster-Management-and-Relief-Coordination-System-
```

### 2. Set Up the Database

Open a MySQL client and execute the scripts **in order**:

```sql
SOURCE setup.sql;      -- creates schema, tables, FKs, functions, procedures, triggers
SOURCE add data.sql;   -- inserts sample data
SOURCE fixes.sql;      -- applies any patch fixes (optional)
```

### 3. Start the Backend

```bash
cd backend
npm install
```

Create or update the `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=dbms_mini_project
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

```bash
npm run dev        # development (auto-reload with Nodemon)
# or
npm start          # production
```

Backend runs at **http://localhost:3000**.

### 4. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**.

---

## Database Schema

### Tables (9)

| Table              | Description                                        |
|--------------------|----------------------------------------------------|
| `AGENCY`           | Relief agencies with parent-child hierarchy         |
| `USER`             | System users with role-based access                 |
| `LOCATION`         | Hierarchical geographic locations                   |
| `DISASTER_EVENT`   | Disaster events with type, severity, and status     |
| `PERSON`           | Volunteers, victims, donors, contacts (JSON fields) |
| `RESOURCE`         | Inventory with type, quantity, unit, and expiry      |
| `RESOURCE_REQUEST` | Requests linked to events and users with priority    |
| `DONATION`         | Monetary and in-kind donations linked to events      |
| `ACTIVITY_LOG`     | Time-stamped activity records for events/people      |

### ER Diagram

The ER diagram is available as `disaster_response_er_diagram.svg` in the project root.

---

## API Reference

### Health & Dashboard

| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| GET    | `/api/health`          | Server health check      |
| GET    | `/api/dashboard/stats` | Dashboard statistics     |

### Agencies

| Method | Endpoint        | Description        |
|--------|-----------------|--------------------|
| GET    | `/api/agencies` | List all agencies  |
| POST   | `/api/agencies` | Create new agency  |

### Users

| Method | Endpoint          | Description       |
|--------|-------------------|-------------------|
| GET    | `/api/users`      | List all users    |
| POST   | `/api/users`      | Create new user   |
| PUT    | `/api/users/:id`  | Update user       |
| DELETE | `/api/users/:id`  | Delete user       |

### Locations

| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | `/api/locations`      | List all locations  |
| POST   | `/api/locations`      | Create new location |
| PUT    | `/api/locations/:id`  | Update location     |
| DELETE | `/api/locations/:id`  | Delete location     |

### Disaster Events

| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| GET    | `/api/events`      | List all events    |
| POST   | `/api/events`      | Create new event   |
| PUT    | `/api/events/:id`  | Update event       |

### Resources

| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/resources`      | List all resources   |
| POST   | `/api/resources`      | Create new resource  |
| PUT    | `/api/resources/:id`  | Update resource      |
| DELETE | `/api/resources/:id`  | Delete resource      |

### Resource Requests

| Method | Endpoint                     | Description             |
|--------|------------------------------|-------------------------|
| GET    | `/api/resource-requests`     | List all requests       |
| POST   | `/api/resource-requests`     | Create new request      |
| PUT    | `/api/resource-requests/:id` | Update request          |

### Donations

| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/donations`      | List all donations   |
| POST   | `/api/donations`      | Create new donation  |
| PUT    | `/api/donations/:id`  | Update donation      |

### People

| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| GET    | `/api/people`      | List all people   |
| POST   | `/api/people`      | Create new person |
| PUT    | `/api/people/:id`  | Update person     |
| DELETE | `/api/people/:id`  | Delete person     |

### Activity Logs

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | `/api/activity-logs`      | List all activity logs   |
| POST   | `/api/activity-logs`      | Create new activity log  |
| PUT    | `/api/activity-logs/:id`  | Update activity log      |

### Legacy Functions

| Method | Endpoint | Body `action`        | Description                                    |
|--------|----------|----------------------|------------------------------------------------|
| POST   | `/api`   | `fetchInitialStatus` | Fetch resource, request, and event status      |
| POST   | `/api`   | `runFunction`        | Execute `GetTotalDonationAmountForEvent(1)`    |
| POST   | `/api`   | `runProcedure1`      | Execute `CALL GetActiveVolunteers()`           |
| POST   | `/api`   | `runProcedure2`      | Execute `CALL AllocateResourceRequest(6)`      |

---

## Environment Variables

| Variable      | Default                    | Description                 |
|---------------|----------------------------|-----------------------------|
| `DB_HOST`     | `localhost`                | MySQL host                  |
| `DB_USER`     | `root`                     | MySQL user                  |
| `DB_PASSWORD` | —                          | MySQL password (**required**)|
| `DB_NAME`     | `dbms_mini_project`        | Database name               |
| `PORT`        | `3000`                     | Backend server port         |
| `CORS_ORIGIN` | `http://localhost:5173`    | Allowed CORS origin         |

---

## Documentation

- [CRUD Operations Guide](CRUD_GUIDE.md) — detailed breakdown of all CRUD endpoints and frontend form components
- [Procedures & Triggers Documentation](PROCEDURES_AND_TRIGGERS_DOCUMENTATION.md) — in-depth explanation of all stored functions, procedures, and triggers

---

## License

This project is licensed under the [MIT License](LICENSE).

Copyright © 2025 Kartik Mavinkatta