# Disaster Management System

A full-stack web application for managing disaster events, resources, donations, and volunteer coordination using React, Node.js, and MySQL.

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env` file and update the database password:
   ```
   DB_PASSWORD=your_mysql_password_here
   ```

4. Set up the database:
   - Run the SQL scripts in this order:
     1. `setup.sql` - Creates the database schema
     2. `add data.sql` - Adds sample data

5. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will start on http://localhost:3000

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on http://localhost:5173

## Features

### Dashboard
- Real-time statistics on active events, pending requests, volunteers, and donations
- Quick action buttons for common tasks

### Data Management
- **Disaster Events**: Create and manage disaster events with location, severity, and status tracking
- **Resources**: Track available resources with quantities and expiry dates
- **Resource Requests**: Manage resource allocation requests with priority levels
- **Donations**: Track monetary and in-kind donations
- **People**: Manage volunteers, victims, and contacts
- **Agencies**: Organize relief agencies and their hierarchies
- **Users**: User management with role-based access
- **Locations**: Geographic location management
- **Activity Logs**: Comprehensive activity tracking

### Database Features
- **Stored Functions**: Calculate total donations for events
- **Stored Procedures**: Get active volunteers and allocate resources automatically
- **Triggers**: Automatic status updates and data validation
- **Foreign Key Constraints**: Data integrity and referential consistency

## API Endpoints

### Health & Dashboard
- `GET /api/health` - Server health check
- `GET /api/dashboard/stats` - Dashboard statistics

### Data Endpoints
- `GET /api/agencies` - List all agencies
- `POST /api/agencies` - Create new agency
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `GET /api/locations` - List all locations
- `GET /api/events` - List all disaster events
- `POST /api/events` - Create new disaster event
- `GET /api/resources` - List all resources
- `GET /api/resource-requests` - List all resource requests
- `GET /api/donations` - List all donations
- `GET /api/people` - List all people
- `GET /api/activity-logs` - List all activity logs

### Legacy Functions
- `POST /api` with action parameter for legacy database operations

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Axios
- **Backend**: Node.js, Express.js, MySQL2
- **Database**: MySQL with stored procedures, functions, and triggers
- **Development**: ESLint, PostCSS, Autoprefixer

## Project Structure

```
disaster-management/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment configuration
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API service functions
│   │   └── App.jsx       # Main application component
│   ├── package.json      # Frontend dependencies
│   ├── vite.config.js    # Vite configuration
│   └── tailwind.config.js # Tailwind CSS configuration
├── setup.sql             # Database schema
└── add data.sql          # Sample data
```

## Environment Variables

Backend `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=dbms_mini_project
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

## Development

1. Start the backend server: `npm run dev` in the backend directory
2. Start the frontend server: `npm run dev` in the frontend directory
3. Access the application at http://localhost:5173
4. The backend API will be available at http://localhost:3000

## Contributing

1. Make sure the database is properly set up with the provided SQL scripts
2. Follow the existing code structure and naming conventions
3. Test all API endpoints before submitting changes
4. Ensure proper error handling and loading states in the frontend