package com.disaster.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "${cors.origin:http://localhost:5173}", allowCredentials = "true")
public class ApiController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Java Server is running");
        response.put("timestamp", java.time.Instant.now().toString());
        return ResponseEntity.ok(response);
    }

    // --- Agencies ---
    @GetMapping("/agencies")
    public ResponseEntity<Map<String, Object>> getAgencies() {
        return executeQuery("SELECT * FROM AGENCY ORDER BY agency_name");
    }

    @PostMapping("/agencies")
    public ResponseEntity<Map<String, Object>> createAgency(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO AGENCY (agency_name, parent_agency_id, agency_type) VALUES (?, ?, ?)";
        return executeUpdate(sql, 
            body.get("agency_name"), 
            body.get("parent_agency_id"), 
            body.get("agency_type")
        );
    }

    // --- Users ---
    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> getUsers() {
        String sql = "SELECT u.*, a.agency_name FROM USER u LEFT JOIN AGENCY a ON u.agency_id = a.agency_id ORDER BY u.name";
        return executeQuery(sql);
    }

    @PostMapping("/users")
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO USER (email, name, role, agency_id) VALUES (?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("email"), 
            body.get("name"), 
            body.get("role"), 
            body.get("agency_id")
        );
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE USER SET email = ?, name = ?, role = ?, agency_id = ? WHERE user_id = ?";
        return executeUpdate(sql, 
            body.get("email"), 
            body.get("name"), 
            body.get("role"), 
            body.get("agency_id"), 
            id
        );
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable("id") Long id) {
        String sql = "DELETE FROM USER WHERE user_id = ?";
        return executeUpdate(sql, id);
    }

    // --- Locations ---
    @GetMapping("/locations")
    public ResponseEntity<Map<String, Object>> getLocations() {
        return executeQuery("SELECT * FROM LOCATION ORDER BY type, name");
    }

    @PostMapping("/locations")
    public ResponseEntity<Map<String, Object>> createLocation(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO LOCATION (name, type, parent_location_id, latitude, longitude) VALUES (?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("type"), 
            body.get("parent_location_id"), 
            body.get("latitude"), 
            body.get("longitude")
        );
    }

    @PutMapping("/locations/{id}")
    public ResponseEntity<Map<String, Object>> updateLocation(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE LOCATION SET name = ?, type = ?, parent_location_id = ?, latitude = ?, longitude = ? WHERE location_id = ?";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("type"), 
            body.get("parent_location_id"), 
            body.get("latitude"), 
            body.get("longitude"), 
            id
        );
    }

    @DeleteMapping("/locations/{id}")
    public ResponseEntity<Map<String, Object>> deleteLocation(@PathVariable("id") Long id) {
        String sql = "DELETE FROM LOCATION WHERE location_id = ?";
        return executeUpdate(sql, id);
    }

    // --- Disaster Events ---
    @GetMapping("/events")
    public ResponseEntity<Map<String, Object>> getEvents() {
        String sql = "SELECT de.*, l.name as location_name FROM DISASTER_EVENT de LEFT JOIN LOCATION l ON de.location_id = l.location_id ORDER BY de.start_time DESC";
        return executeQuery(sql);
    }

    @PostMapping("/events")
    public ResponseEntity<Map<String, Object>> createEvent(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO DISASTER_EVENT (name, event_type, status, start_time, end_time, location_id, severity_level, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("event_type"), 
            body.get("status"), 
            body.get("start_time"), 
            body.get("end_time"), 
            body.get("location_id"), 
            body.get("severity_level"), 
            body.get("description")
        );
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<Map<String, Object>> updateEvent(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String status = (String) body.get("status");
        Object endTime = body.get("end_time");
        if ("closed".equals(status) && (endTime == null || String.valueOf(endTime).isEmpty())) {
            endTime = new java.sql.Timestamp(System.currentTimeMillis());
        }
        String sql = "UPDATE DISASTER_EVENT SET name = ?, event_type = ?, status = ?, start_time = ?, end_time = ?, location_id = ?, severity_level = ?, description = ? WHERE event_id = ?";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("event_type"), 
            status, 
            body.get("start_time"), 
            endTime, 
            body.get("location_id"), 
            body.get("severity_level"), 
            body.get("description"), 
            id
        );
    }

    // --- Resources ---
    @GetMapping("/resources")
    public ResponseEntity<Map<String, Object>> getResources() {
        String sql = "SELECT r.*, l.name as location_name FROM RESOURCE r LEFT JOIN LOCATION l ON r.location_id = l.location_id ORDER BY r.name";
        return executeQuery(sql);
    }

    @PostMapping("/resources")
    public ResponseEntity<Map<String, Object>> createResource(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO RESOURCE (name, resource_type, location_id, quantity, unit, expiry_date) VALUES (?, ?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("resource_type"), 
            body.get("location_id"), 
            body.get("quantity"), 
            body.get("unit"), 
            body.get("expiry_date")
        );
    }

    @PutMapping("/resources/{id}")
    public ResponseEntity<Map<String, Object>> updateResource(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE RESOURCE SET name = ?, resource_type = ?, location_id = ?, quantity = ?, unit = ?, expiry_date = ? WHERE resource_id = ?";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("resource_type"), 
            body.get("location_id"), 
            body.get("quantity"), 
            body.get("unit"), 
            body.get("expiry_date"), 
            id
        );
    }

    @DeleteMapping("/resources/{id}")
    public ResponseEntity<Map<String, Object>> deleteResource(@PathVariable("id") Long id) {
        return executeUpdate("DELETE FROM RESOURCE WHERE resource_id = ?", id);
    }

    // --- People ---
    @GetMapping("/people")
    public ResponseEntity<Map<String, Object>> getPeople() {
        return executeQuery("SELECT * FROM PERSON ORDER BY name");
    }

    @PostMapping("/people")
    public ResponseEntity<Map<String, Object>> createPerson(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO PERSON (name, age, gender, contact_info, emergency_contact, address, associated_event_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("age"), 
            body.get("gender"), 
            body.get("contact_info"), 
            body.get("emergency_contact"), 
            body.get("address"), 
            body.get("associated_event_id"), 
            body.get("status")
        );
    }

    @PutMapping("/people/{id}")
    public ResponseEntity<Map<String, Object>> updatePerson(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE PERSON SET name = ?, age = ?, gender = ?, contact_info = ?, emergency_contact = ?, address = ?, associated_event_id = ?, status = ? WHERE person_id = ?";
        return executeUpdate(sql, 
            body.get("name"), 
            body.get("age"), 
            body.get("gender"), 
            body.get("contact_info"), 
            body.get("emergency_contact"), 
            body.get("address"), 
            body.get("associated_event_id"), 
            body.get("status"), 
            id
        );
    }

    @DeleteMapping("/people/{id}")
    public ResponseEntity<Map<String, Object>> deletePerson(@PathVariable("id") Long id) {
        return executeUpdate("DELETE FROM PERSON WHERE person_id = ?", id);
    }

    // --- Resource Requests ---
    @GetMapping("/resource-requests")
    public ResponseEntity<Map<String, Object>> getResourceRequests() {
        String sql = "SELECT req.*, e.name as event_name, l.name as location_name " +
                     "FROM RESOURCE_REQUEST req " +
                     "LEFT JOIN DISASTER_EVENT e ON req.event_id = e.event_id " +
                     "LEFT JOIN LOCATION l ON req.location_id = l.location_id " +
                     "ORDER BY req.request_date DESC";
        return executeQuery(sql);
    }

    @PostMapping("/resource-requests")
    public ResponseEntity<Map<String, Object>> createResourceRequest(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO RESOURCE_REQUEST (event_id, location_id, requested_by_agency_id, resource_type, quantity, urgency, status) VALUES (?, ?, ?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("event_id"), 
            body.get("location_id"), 
            body.get("requested_by_agency_id"), 
            body.get("resource_type"), 
            body.get("quantity"), 
            body.get("urgency"), 
            body.get("status")
        );
    }

    @PutMapping("/resource-requests/{id}")
    public ResponseEntity<Map<String, Object>> updateResourceRequest(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE RESOURCE_REQUEST SET event_id = ?, location_id = ?, requested_by_agency_id = ?, resource_type = ?, quantity = ?, urgency = ?, status = ? WHERE request_id = ?";
        return executeUpdate(sql, 
            body.get("event_id"), 
            body.get("location_id"), 
            body.get("requested_by_agency_id"), 
            body.get("resource_type"), 
            body.get("quantity"), 
            body.get("urgency"), 
            body.get("status"), 
            id
        );
    }

    @DeleteMapping("/resource-requests/{id}")
    public ResponseEntity<Map<String, Object>> deleteResourceRequest(@PathVariable("id") Long id) {
        return executeUpdate("DELETE FROM RESOURCE_REQUEST WHERE request_id = ?", id);
    }

    // --- Donations ---
    @GetMapping("/donations")
    public ResponseEntity<Map<String, Object>> getDonations() {
        return executeQuery("SELECT * FROM DONATION ORDER BY donation_date DESC");
    }

    @PostMapping("/donations")
    public ResponseEntity<Map<String, Object>> createDonation(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO DONATION (donor_name, type, amount_value, mapped_resource_id, agency_id) VALUES (?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("donor_name"), 
            body.get("type"), 
            body.get("amount_value"), 
            body.get("mapped_resource_id"), 
            body.get("agency_id")
        );
    }

    @PutMapping("/donations/{id}")
    public ResponseEntity<Map<String, Object>> updateDonation(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE DONATION SET donor_name = ?, type = ?, amount_value = ?, mapped_resource_id = ?, agency_id = ? WHERE donation_id = ?";
        return executeUpdate(sql, 
            body.get("donor_name"), 
            body.get("type"), 
            body.get("amount_value"), 
            body.get("mapped_resource_id"), 
            body.get("agency_id"), 
            id
        );
    }

    @DeleteMapping("/donations/{id}")
    public ResponseEntity<Map<String, Object>> deleteDonation(@PathVariable("id") Long id) {
        return executeUpdate("DELETE FROM DONATION WHERE donation_id = ?", id);
    }

    // --- Activity Logs ---
    @GetMapping("/activity-logs")
    public ResponseEntity<Map<String, Object>> getActivityLogs() {
        String sql = "SELECT al.*, p.name as person_name, e.name as event_name " +
                     "FROM ACTIVITY_LOG al " +
                     "LEFT JOIN PERSON p ON al.person_id = p.person_id " +
                     "LEFT JOIN DISASTER_EVENT e ON al.event_id = e.event_id " +
                     "ORDER BY al.timestamp DESC LIMIT 50";
        return executeQuery(sql);
    }

    @PostMapping("/activity-logs")
    public ResponseEntity<Map<String, Object>> createActivityLog(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO ACTIVITY_LOG (event_id, person_id, activity_type, description, priority, status) VALUES (?, ?, ?, ?, ?, ?)";
        return executeUpdate(sql, 
            body.get("event_id"), 
            body.get("person_id"), 
            body.get("activity_type"), 
            body.get("description"),
            body.get("priority"),
            body.get("status")
        );
    }

    @PutMapping("/activity-logs/{id}")
    public ResponseEntity<Map<String, Object>> updateActivityLog(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        String sql = "UPDATE ACTIVITY_LOG SET event_id = ?, person_id = ?, activity_type = ?, description = ?, priority = ?, status = ? WHERE log_id = ?";
        return executeUpdate(sql, 
            body.get("event_id"), 
            body.get("person_id"), 
            body.get("activity_type"), 
            body.get("description"),
            body.get("priority"),
            body.get("status"), 
            id
        );
    }

    @DeleteMapping("/activity-logs/{id}")
    public ResponseEntity<Map<String, Object>> deleteActivityLog(@PathVariable("id") Long id) {
        return executeUpdate("DELETE FROM ACTIVITY_LOG WHERE log_id = ?", id);
    }

    // --- Dashboard Stats ---
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> response = new HashMap<>();
        try {
            Long totalPeople = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM PERSON", Long.class);
            Long totalEvents = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM DISASTER_EVENT", Long.class);
            Long activeEvents = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM DISASTER_EVENT WHERE status = 'active'", Long.class);
            Long totalResources = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM RESOURCE", Long.class);
            Long pendingRequests = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM RESOURCE_REQUEST WHERE status = 'pending'", Long.class);

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalPeople", totalPeople);
            stats.put("totalEvents", totalEvents);
            stats.put("activeEvents", activeEvents);
            stats.put("totalResources", totalResources);
            stats.put("pendingRequests", pendingRequests);

            response.put("success", true);
            response.put("data", stats);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    // Generic DB Helpers
    private ResponseEntity<Map<String, Object>> executeQuery(String sql, Object... params) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, params);
            response.put("success", true);
            response.put("data", rows);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    private ResponseEntity<Map<String, Object>> executeUpdate(String sql, Object... params) {
        Map<String, Object> response = new HashMap<>();
        try {
            int result = jdbcTemplate.update(sql, params);
            response.put("success", true);
            Map<String, Object> data = new HashMap<>();
            data.put("affectedRows", result);
            response.put("data", data);
            if (result == 0) {
                response.put("message", "No rows affected, possibly invalid ID");
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
}