package com.aimanage.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import javax.sql.DataSource;
import java.net.HttpURLConnection;
import java.net.URL;
import java.sql.Connection;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {
    
    @Autowired
    private DataSource dataSource;
    
    @Value("${server.port:8081}")
    private int serverPort;
    
    private static final LocalDateTime START_TIME = LocalDateTime.now();
    
    @GetMapping("/health")
    public Result<Map<String, Object>> health() {
        Map<String, Object> result = new HashMap<>();
        
        // MySQL 健康检查
        Map<String, Object> mysqlStatus = checkMysql();
        
        // 后端状态
        Map<String, Object> backendStatus = new HashMap<>();
        backendStatus.put("status", "UP");
        backendStatus.put("version", "1.0.0");
        backendStatus.put("uptime", calculateUptime());
        
        // 前端状态
        Map<String, Object> frontendStatus = checkFrontend();
        
        Map<String, Object> services = new HashMap<>();
        services.put("mysql", mysqlStatus);
        services.put("backend", backendStatus);
        services.put("frontend", frontendStatus);
        
        result.put("services", services);
        result.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        
        // 判断整体状态
        boolean allUp = "UP".equals(mysqlStatus.get("status")) 
            && "UP".equals(backendStatus.get("status"))
            && "UP".equals(frontendStatus.get("status"));
        result.put("status", allUp ? "UP" : "DEGRADED");
        
        return Result.success(result);
    }
    
    private Map<String, Object> checkMysql() {
        Map<String, Object> status = new HashMap<>();
        long start = System.currentTimeMillis();
        
        try (Connection conn = dataSource.getConnection()) {
            conn.createStatement().executeQuery("SELECT 1");
            long latency = System.currentTimeMillis() - start;
            status.put("status", "UP");
            status.put("latencyMs", latency);
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }
        
        return status;
    }
    
    private Map<String, Object> checkFrontend() {
        Map<String, Object> status = new HashMap<>();
        
        try {
            URL url = new URL("http://localhost:5173");
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("HEAD");
            connection.setConnectTimeout(3000);
            connection.setReadTimeout(3000);
            int responseCode = connection.getResponseCode();
            connection.disconnect();
            
            if (responseCode == 200 || responseCode == 301 || responseCode == 302) {
                status.put("status", "UP");
            } else {
                status.put("status", "DOWN");
                status.put("responseCode", responseCode);
            }
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }
        
        return status;
    }
    
    private String calculateUptime() {
        Duration duration = Duration.between(START_TIME, LocalDateTime.now());
        long hours = duration.toHours();
        long minutes = duration.toMinutesPart();
        return String.format("%dh%dm", hours, minutes);
    }
}
