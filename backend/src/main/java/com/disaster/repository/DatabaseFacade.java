package com.disaster.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

// Pattern: Repository / Singleton (Spring Bean) / Facade
// Principle: Single Responsibility Principle (Handling data access separate from web layer)
@Repository
public class DatabaseFacade {

    // Principle: Dependency Injection (IoC)
    private final JdbcTemplate jdbcTemplate;

    public DatabaseFacade(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> query(String sql, Object... params) {
        return jdbcTemplate.queryForList(sql, params);
    }

    public <T> T queryForObject(String sql, Class<T> requiredType, Object... params) {
        return jdbcTemplate.queryForObject(sql, requiredType, params);
    }

    public int update(String sql, Object... params) {
        return jdbcTemplate.update(sql, params);
    }
}
