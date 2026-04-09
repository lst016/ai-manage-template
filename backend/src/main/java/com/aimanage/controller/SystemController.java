package com.aimanage.controller;

import com.aimanage.service.CacheService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.ThreadMXBean;
import java.net.HttpURLConnection;
import java.net.URL;
import java.sql.Connection;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/system")
@CrossOrigin(origins = "*")
public class SystemController {

    @Autowired
    private CacheService cacheService;

    @Autowired
    private DataSource dataSource;

    @Value("${ai.api.url:http://localhost:5337}")
    private String aiApiUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final AtomicLong requestCount = new AtomicLong(0);
    private final MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
    private final ThreadMXBean threadBean = ManagementFactory.getThreadMXBean();
    private final LocalDateTime startTime = LocalDateTime.now();

    @PostConstruct
    public void init() {
        // 初始化统计
    }

    // 请求计数拦截（通过 AOP 或过滤器统计）
    public void incrementRequestCount() {
        requestCount.incrementAndGet();
    }

    @GetMapping("/metrics")
    public Map<String, Object> getMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        
        // 内存信息
        Map<String, Object> memory = new HashMap<>();
        memory.put("heapUsed", memoryBean.getHeapMemoryUsage().getUsed() / 1024 / 1024);
        memory.put("heapMax", memoryBean.getHeapMemoryUsage().getMax() / 1024 / 1024);
        memory.put("nonHeapUsed", memoryBean.getNonHeapMemoryUsage().getUsed() / 1024 / 1024);
        metrics.put("memory", memory);

        // 线程信息
        Map<String, Object> threads = new HashMap<>();
        threads.put("count", threadBean.getThreadCount());
        threads.put("peak", threadBean.getPeakThreadCount());
        threads.put("daemon", threadBean.getDaemonThreadCount());
        metrics.put("threads", threads);

        // 应用指标
        metrics.put("requestCount", requestCount.get());
        metrics.put("uptime", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);

        return metrics;
    }

    @PostMapping("/cache/clear")
    public Map<String, Object> clearCache() {
        cacheService.deleteByPattern("query:*");
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Query cache cleared");
        return result;
    }

    /**
     * 增强版健康检查
     * 检查 MySQL、Redis、AI API 等依赖服务状态
     */
    @GetMapping("/health")
    public Result<Map<String, Object>> health() {
        Map<String, Object> result = new HashMap<>();
        
        // MySQL 健康检查
        Map<String, Object> mysqlStatus = checkMysql();
        
        // Redis 健康检查
        Map<String, Object> redisStatus = checkRedis();
        
        // AI API 健康检查
        Map<String, Object> aiApiStatus = checkAiApi();
        
        // 应用基本信息
        Map<String, Object> appStatus = new HashMap<>();
        appStatus.put("status", "UP");
        appStatus.put("uptime", calculateUptime());
        appStatus.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        
        result.put("mysql", mysqlStatus);
        result.put("redis", redisStatus);
        result.put("aiApi", aiApiStatus);
        result.put("application", appStatus);
        
        // 整体状态判断
        boolean allUp = "UP".equals(mysqlStatus.get("status"))
            && "UP".equals(redisStatus.get("status"))
            && "UP".equals(aiApiStatus.get("status"));
        result.put("status", allUp ? "UP" : "DEGRADED");
        result.put("timestamp", System.currentTimeMillis());
        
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
            status.put("message", "MySQL connection successful");
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }
        
        return status;
    }

    private Map<String, Object> checkRedis() {
        Map<String, Object> status = new HashMap<>();
        long start = System.currentTimeMillis();
        
        try {
            // 简单测试 Redis 连接和读写
            String testKey = "health:check:" + System.currentTimeMillis();
            cacheService.set(testKey, "ok", 1);
            Object value = cacheService.get(testKey);
            cacheService.delete(testKey);
            
            long latency = System.currentTimeMillis() - start;
            if ("ok".equals(value)) {
                status.put("status", "UP");
                status.put("latencyMs", latency);
                status.put("message", "Redis connection successful");
            } else {
                status.put("status", "DOWN");
                status.put("error", "Redis read/write test failed");
            }
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }
        
        return status;
    }

    private Map<String, Object> checkAiApi() {
        Map<String, Object> status = new HashMap<>();
        long start = System.currentTimeMillis();
        
        try {
            URL url = new URL(aiApiUrl + "/v1/models");
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(3000);
            connection.setReadTimeout(3000);
            
            int responseCode = connection.getResponseCode();
            long latency = System.currentTimeMillis() - start;
            connection.disconnect();
            
            if (responseCode == 200) {
                status.put("status", "UP");
                status.put("latencyMs", latency);
                status.put("message", "AI API is reachable");
            } else if (responseCode == 401 || responseCode == 403) {
                // API 可达但认证问题，不算 DOWN
                status.put("status", "UP");
                status.put("latencyMs", latency);
                status.put("message", "AI API reachable (auth required)");
            } else {
                status.put("status", "DEGRADED");
                status.put("responseCode", responseCode);
                status.put("message", "AI API returned non-200");
            }
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }
        
        return status;
    }

    private String calculateUptime() {
        long seconds = java.time.Duration.between(startTime, LocalDateTime.now()).getSeconds();
        long hours = seconds / 3600;
        long minutes = (seconds % 3600) / 60;
        return String.format("%dh %dm", hours, minutes);
    }
}
