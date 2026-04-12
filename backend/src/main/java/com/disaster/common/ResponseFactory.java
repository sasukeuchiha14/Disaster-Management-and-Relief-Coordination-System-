package com.disaster.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.Map;

// Pattern: Static Factory Method for standardized API responses
public class ResponseFactory {

    private ResponseFactory() {
        // Prevent instantiation
    }

    public static ResponseEntity<Map<String, Object>> success(Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", data);
        return ResponseEntity.ok(response);
    }

    public static ResponseEntity<Map<String, Object>> success(int affectedRows) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        Map<String, Object> data = new HashMap<>();
        data.put("affectedRows", affectedRows);
        response.put("data", data);
        if (affectedRows == 0) {
            response.put("message", "No rows affected, possibly invalid ID");
        }
        return ResponseEntity.ok(response);
    }

    public static ResponseEntity<Map<String, Object>> error(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
