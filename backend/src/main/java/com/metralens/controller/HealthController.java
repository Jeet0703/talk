package com.metralens.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("service", "metralens-backend");
        body.put("status", "UP");
        body.put("timestamp", Instant.now().toString());
        try (Connection conn = dataSource.getConnection()) {
            body.put("database", conn.getMetaData().getDatabaseProductName());
            body.put("dbValid", conn.isValid(2));
        } catch (Exception ex) {
            body.put("database", "UNAVAILABLE");
            body.put("dbValid", false);
        }
        return ResponseEntity.ok(body);
    }
}
