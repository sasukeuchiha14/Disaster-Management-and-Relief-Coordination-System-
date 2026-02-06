const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000; 

// --- Configuration ---
const DB_CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD, // Get from environment variable
    database: process.env.DB_NAME || 'dbms_mini_project',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// --- Middleware ---
// Enable CORS for client-side access
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
})); 
// To parse JSON bodies from client requests
app.use(express.json()); 

// Create a connection pool for efficient database handling
const pool = mysql.createPool(DB_CONFIG);

// --- API Endpoints ---

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// Agencies endpoints
app.get('/api/agencies', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query('SELECT * FROM AGENCY ORDER BY agency_name');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/agencies', async (req, res) => {
    let connection;
    try {
        const { agency_name, parent_agency_id, agency_type } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO AGENCY (agency_name, parent_agency_id, agency_type) VALUES (?, ?, ?)',
            [agency_name, parent_agency_id, agency_type]
        );
        res.json({ success: true, data: { agency_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Users endpoints
app.get('/api/users', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT u.*, a.agency_name 
            FROM USER u 
            LEFT JOIN AGENCY a ON u.agency_id = a.agency_id 
            ORDER BY u.name
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/users', async (req, res) => {
    let connection;
    try {
        const { email, name, role, agency_id } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO USER (email, name, role, agency_id) VALUES (?, ?, ?, ?)',
            [email, name, role, agency_id]
        );
        res.json({ success: true, data: { user_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/users/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { email, name, role, agency_id } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE USER SET email = ?, name = ?, role = ?, agency_id = ? WHERE user_id = ?',
            [email, name, role, agency_id || null, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, data: { user_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/users/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        connection = await pool.getConnection();
        const [result] = await connection.query('DELETE FROM USER WHERE user_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Locations endpoints
app.get('/api/locations', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query('SELECT * FROM LOCATION ORDER BY type, name');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/locations', async (req, res) => {
    let connection;
    try {
        const { name, type, parent_location_id, latitude, longitude } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO LOCATION (name, type, parent_location_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
            [name, type, parent_location_id || null, latitude || null, longitude || null]
        );
        res.json({ success: true, data: { location_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/locations/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { name, type, parent_location_id, latitude, longitude } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE LOCATION SET name = ?, type = ?, parent_location_id = ?, latitude = ?, longitude = ? WHERE location_id = ?',
            [name, type, parent_location_id || null, latitude || null, longitude || null, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Location not found' });
        }
        res.json({ success: true, data: { location_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/locations/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        connection = await pool.getConnection();
        const [result] = await connection.query('DELETE FROM LOCATION WHERE location_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Location not found' });
        }
        res.json({ success: true, message: 'Location deleted successfully' });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Disaster Events endpoints
app.get('/api/events', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT de.*, l.name as location_name 
            FROM DISASTER_EVENT de 
            LEFT JOIN LOCATION l ON de.location_id = l.location_id 
            ORDER BY de.start_time DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/events', async (req, res) => {
    let connection;
    try {
        const { name, event_type, status, start_time, end_time, location_id, severity_level, description } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO DISASTER_EVENT (name, event_type, status, start_time, end_time, location_id, severity_level, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, event_type, status, start_time, end_time, location_id, severity_level, description]
        );
        res.json({ success: true, data: { event_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/events/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { name, event_type, status, start_time, end_time, location_id, severity_level, description } = req.body;
        connection = await pool.getConnection();
        
        // Auto-set end_time to current timestamp if status is being changed to 'closed' and end_time is not provided
        let finalEndTime = end_time;
        if (status === 'closed' && !end_time) {
            finalEndTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
        }
        
        const [result] = await connection.query(
            'UPDATE DISASTER_EVENT SET name = ?, event_type = ?, status = ?, start_time = ?, end_time = ?, location_id = ?, severity_level = ?, description = ? WHERE event_id = ?',
            [name, event_type, status, start_time, finalEndTime, location_id || null, severity_level, description, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        res.json({ success: true, data: { event_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Resources endpoints
app.get('/api/resources', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT r.*, l.name as location_name 
            FROM RESOURCE r 
            LEFT JOIN LOCATION l ON r.location_id = l.location_id 
            ORDER BY r.name
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/resources', async (req, res) => {
    let connection;
    try {
        const { name, resource_type, location_id, quantity, unit, expiry_date } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO RESOURCE (name, resource_type, location_id, quantity, unit, expiry_date) VALUES (?, ?, ?, ?, ?, ?)',
            [name, resource_type, location_id || null, quantity, unit, expiry_date || null]
        );
        res.json({ success: true, data: { resource_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/resources/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { name, resource_type, location_id, quantity, unit, expiry_date } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE RESOURCE SET name = ?, resource_type = ?, location_id = ?, quantity = ?, unit = ?, expiry_date = ? WHERE resource_id = ?',
            [name, resource_type, location_id || null, quantity, unit, expiry_date || null, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }
        res.json({ success: true, message: 'Resource updated successfully' });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/resources/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        connection = await pool.getConnection();
        const [result] = await connection.query('DELETE FROM RESOURCE WHERE resource_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }
        res.json({ success: true, message: 'Resource deleted successfully' });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Resource Requests endpoints
app.get('/api/resource-requests', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT rr.*, de.name as event_name, u.name as requested_by_name 
            FROM RESOURCE_REQUEST rr 
            LEFT JOIN DISASTER_EVENT de ON rr.event_id = de.event_id 
            LEFT JOIN USER u ON rr.requested_by = u.user_id 
            ORDER BY rr.priority DESC, rr.request_id DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/resource-requests', async (req, res) => {
    let connection;
    try {
        const { event_id, requested_by, resource_type, quantity_needed, priority } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO RESOURCE_REQUEST (event_id, requested_by, resource_type, quantity_needed, priority, status) VALUES (?, ?, ?, ?, ?, ?)',
            [event_id, requested_by, resource_type, quantity_needed, priority || 'medium', 'pending']
        );
        res.json({ success: true, data: { request_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/resource-requests/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { event_id, requested_by, resource_type, quantity_needed, priority, status } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE RESOURCE_REQUEST SET event_id = ?, requested_by = ?, resource_type = ?, quantity_needed = ?, priority = ?, status = ? WHERE request_id = ?',
            [event_id, requested_by, resource_type, quantity_needed, priority, status, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Resource request not found' });
        }
        res.json({ success: true, data: { request_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Donations endpoints
app.get('/api/donations', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT d.*, de.name as event_name 
            FROM DONATION d 
            LEFT JOIN DISASTER_EVENT de ON d.event_id = de.event_id 
            ORDER BY d.date_received DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/donations', async (req, res) => {
    let connection;
    try {
        const { donor_name, donation_type, amount, event_id, amount_used } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO DONATION (donor_name, donation_type, amount, event_id, status, amount_used) VALUES (?, ?, ?, ?, ?, ?)',
            [donor_name, donation_type, amount, event_id || null, 'received', amount_used || 0]
        );
        res.json({ success: true, data: { donation_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/donations/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { donor_name, donation_type, amount, event_id, status, amount_used } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE DONATION SET donor_name = ?, donation_type = ?, amount = ?, event_id = ?, status = ?, amount_used = ? WHERE donation_id = ?',
            [donor_name, donation_type, amount, event_id || null, status, amount_used || 0, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Donation not found' });
        }
        res.json({ success: true, data: { donation_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// People endpoints
app.get('/api/people', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query('SELECT * FROM PERSON ORDER BY name');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/people', async (req, res) => {
    let connection;
    try {
        const { name, person_type, contact_info, status, family_name, blood_type, skills, availability } = req.body;
        connection = await pool.getConnection();
        
        // Convert objects to JSON strings for JSON columns
        const contactInfoJson = contact_info ? JSON.stringify(contact_info) : null;
        const skillsJson = skills ? JSON.stringify(skills) : null;
        const availabilityJson = availability ? JSON.stringify(availability) : null;
        
        const [result] = await connection.query(
            'INSERT INTO PERSON (name, person_type, contact_info, status, family_name, blood_type, skills, availability) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, person_type, contactInfoJson, status || null, family_name || null, blood_type || null, skillsJson, availabilityJson]
        );
        res.json({ success: true, data: { person_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/people/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { name, person_type, contact_info, status, family_name, blood_type, skills, availability } = req.body;
        connection = await pool.getConnection();
        
        // Convert objects to JSON strings for JSON columns
        const contactInfoJson = contact_info ? JSON.stringify(contact_info) : null;
        const skillsJson = skills ? JSON.stringify(skills) : null;
        const availabilityJson = availability ? JSON.stringify(availability) : null;
        
        const [result] = await connection.query(
            'UPDATE PERSON SET name = ?, person_type = ?, contact_info = ?, status = ?, family_name = ?, blood_type = ?, skills = ?, availability = ? WHERE person_id = ?',
            [name, person_type, contactInfoJson, status || null, family_name || null, blood_type || null, skillsJson, availabilityJson, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Person not found' });
        }
        res.json({ success: true, data: { person_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/people/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        connection = await pool.getConnection();
        const [result] = await connection.query('DELETE FROM PERSON WHERE person_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Person not found' });
        }
        res.json({ success: true, message: 'Person deleted successfully' });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Activity Log endpoints
app.get('/api/activity-logs', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [rows] = await connection.query(`
            SELECT al.*, de.name as event_name, p.name as person_name 
            FROM ACTIVITY_LOG al 
            LEFT JOIN DISASTER_EVENT de ON al.event_id = de.event_id 
            LEFT JOIN PERSON p ON al.person_id = p.person_id 
            ORDER BY al.timestamp DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/activity-logs', async (req, res) => {
    let connection;
    try {
        const { event_id, person_id, activity_type, description, priority, status } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status) VALUES (?, ?, ?, ?, ?, ?)',
            [event_id, person_id, activity_type, description, priority || 'medium', status || 'pending']
        );
        res.json({ success: true, data: { log_id: result.insertId } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/activity-logs/:id', async (req, res) => {
    let connection;
    try {
        const { id } = req.params;
        const { event_id, person_id, activity_type, description, priority, status } = req.body;
        connection = await pool.getConnection();
        const [result] = await connection.query(
            'UPDATE ACTIVITY_LOG SET event_id = ?, person_id = ?, activity_type = ?, description = ?, priority = ?, status = ? WHERE log_id = ?',
            [event_id, person_id, activity_type, description, priority, status, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Activity log not found' });
        }
        res.json({ success: true, data: { log_id: id } });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Dashboard statistics endpoint
app.get('/api/dashboard/stats', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const [stats] = await connection.query(`
            SELECT 
                (SELECT COUNT(*) FROM DISASTER_EVENT WHERE status = 'active') as active_events,
                (SELECT COUNT(*) FROM RESOURCE_REQUEST WHERE status = 'pending') as pending_requests,
                (SELECT COUNT(*) FROM PERSON WHERE person_type = 'volunteer' AND status = 'active') as active_volunteers,
                (SELECT SUM(amount) FROM DONATION WHERE donation_type = 'cash' AND status = 'received') as total_donations
        `);
        res.json({ success: true, data: stats[0] });
    } catch (error) {
        console.error('Database Error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// --- API Endpoint ---
app.post('/api', async (req, res) => {
    const { action } = req.body;
    let connection;

    try {
        connection = await pool.getConnection();

        switch (action) {
            case 'fetchInitialStatus':
                // Fetches resource, request, and event status
                const [statusRows] = await connection.query(`
                    SELECT 
                        (SELECT quantity FROM RESOURCE WHERE resource_id = 1) AS resourceQty,
                        (SELECT status FROM RESOURCE_REQUEST WHERE request_id = 6) AS requestStatus,
                        (SELECT status FROM DISASTER_EVENT WHERE event_id = 3) AS eventStatus;
                `);

                const status = statusRows[0];
                const data = {
                    resourceQty: `${parseFloat(status.resourceQty).toFixed(2)} liters`,
                    requestStatus: status.requestStatus,
                    eventStatus: status.eventStatus
                };
                res.json({ success: true, data });
                break;

            case 'runFunction':
                // Executes Function: GetTotalDonationAmountForEvent(1)
                const [functionRows] = await connection.query('SELECT GetTotalDonationAmountForEvent(1) AS total_cash_donation;');
                res.json({ success: true, data: functionRows[0] });
                break;

            case 'runProcedure1':
                // Executes Procedure: CALL GetActiveVolunteers()
                // The results are in the first element of the array returned by mysql2
                const [procedure1Result] = await connection.query('CALL GetActiveVolunteers();');
                res.json({ success: true, data: procedure1Result[0] }); 
                break;

            case 'runProcedure2':
                // Executes Procedure: CALL AllocateResourceRequest(6) (Transactional)
                await connection.beginTransaction();
                const [procedure2Result] = await connection.query('CALL AllocateResourceRequest(?);', [6]);
                await connection.commit();
                
                // The procedure returns a result set with a single message column 'Result'
                res.json({ success: true, data: { message: procedure2Result[0][0].Result } });
                break;

            default:
                res.status(400).json({ success: false, message: 'Invalid action requested.' });
        }
    } catch (error) {
        // Rollback transaction on failure
        if (connection) {
            await connection.rollback();
        }
        console.error('Database Error:', error.message);
        // Send a detailed error message back to the client for debugging
        res.status(500).json({ success: false, message: `DB Query failed: ${error.message}` });
    } finally {
        // Release the connection back to the pool
        if (connection) {
            connection.release();
        }
    }
});

// --- Server Startup ---
app.listen(port, () => {
    console.log(`Node.js API listening at http://localhost:${port}`);
    console.log('IMPORTANT: Update the API_URL in your HTML file to: http://localhost:3000/api');
});
