package com.aimanage.controller;

import com.aimanage.service.RateLimitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * 限流控制器
 * 提供限流配置管理和状态监控
 */
@RestController
@RequestMapping("/api/system/rate-limit")
@CrossOrigin(origins = "*")
public class RateLimitController {

    @Autowired
    private RateLimitService rateLimitService;

    // 限流配置（内存存储，可扩展为数据库）
    private final ConcurrentMap<String, RateLimitConfig> configs = new ConcurrentHashMap<>();

    /**
     * 获取限流配置
     */
    @GetMapping("/config")
    public Result<Map<String, Object>> getConfig() {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> defaultConfig = new HashMap<>();
        defaultConfig.put("globalLimit", 1000);
        defaultConfig.put("globalWindowSeconds", 60);
        defaultConfig.put("defaultPerEndpointLimit", 100);
        defaultConfig.put("defaultPerEndpointWindow", 60);
        
        Map<String, Object> endpointConfigs = new HashMap<>();
        for (Map.Entry<String, RateLimitConfig> entry : configs.entrySet()) {
            Map<String, Object> ec = new HashMap<>();
            ec.put("limit", entry.getValue().limit);
            ec.put("windowSeconds", entry.getValue().windowSeconds);
            ec.put("algorithm", entry.getValue().algorithm);
            endpointConfigs.put(entry.getKey(), ec);
        }
        
        result.put("default", defaultConfig);
        result.put("endpoints", endpointConfigs);
        result.put("timestamp", System.currentTimeMillis());
        
        return Result.success(result);
    }

    /**
     * 更新限流配置
     */
    @PutMapping("/config")
    public Result<Map<String, Object>> updateConfig(@RequestBody Map<String, Object> req) {
        String endpoint = (String) req.get("endpoint");
        Integer limit = req.get("limit") != null ? ((Number) req.get("limit")).intValue() : null;
        Integer windowSeconds = req.get("windowSeconds") != null ? ((Number) req.get("windowSeconds")).intValue() : null;
        String algorithm = (String) req.getOrDefault("algorithm", "sliding_window");
        
        if (endpoint == null || endpoint.isEmpty()) {
            return Result.error("endpoint is required");
        }
        if (limit == null || limit <= 0) {
            return Result.error("limit must be positive");
        }
        if (windowSeconds == null || windowSeconds <= 0) {
            return Result.error("windowSeconds must be positive");
        }
        
        RateLimitConfig config = new RateLimitConfig();
        config.endpoint = endpoint;
        config.limit = limit;
        config.windowSeconds = windowSeconds;
        config.algorithm = algorithm;
        
        configs.put(endpoint, config);
        
        // 清除旧记录使新配置生效
        rateLimitService.clear(endpoint);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("endpoint", endpoint);
        result.put("config", config);
        
        return Result.success(result);
    }

    /**
     * 获取各端点限流状态
     */
    @GetMapping("/status")
    public Result<Map<String, Object>> getStatus() {
        Map<String, Object> result = new HashMap<>();
        
        // 获取配置的端点状态
        Map<String, Object> endpoints = new HashMap<>();
        for (Map.Entry<String, RateLimitConfig> entry : configs.entrySet()) {
            Map<String, Object> status = new HashMap<>();
            status.put("endpoint", entry.getKey());
            status.put("limit", entry.getValue().limit);
            status.put("windowSeconds", entry.getValue().windowSeconds);
            status.put("algorithm", entry.getValue().algorithm);
            status.put("currentCount", getCurrentCount(entry.getKey()));
            status.put("allowed", rateLimitService.isAllowed(entry.getKey(), entry.getValue().limit, entry.getValue().windowSeconds));
            endpoints.put(entry.getKey(), status);
        }
        
        // 添加一些默认端点状态
        addDefaultEndpointStatus(endpoints, "/api/ai/query", 100, 60);
        addDefaultEndpointStatus(endpoints, "/api/ai/chat", 50, 60);
        addDefaultEndpointStatus(endpoints, "/api/user/*", 200, 60);
        addDefaultEndpointStatus(endpoints, "/api/system/*", 300, 60);
        
        result.put("endpoints", endpoints);
        result.put("totalEndpoints", endpoints.size());
        result.put("timestamp", System.currentTimeMillis());
        
        return Result.success(result);
    }

    private void addDefaultEndpointStatus(Map<String, Object> endpoints, String pattern, int limit, int window) {
        if (!endpoints.containsKey(pattern)) {
            Map<String, Object> status = new HashMap<>();
            status.put("endpoint", pattern);
            status.put("limit", limit);
            status.put("windowSeconds", window);
            status.put("algorithm", "sliding_window");
            status.put("currentCount", getCurrentCount(pattern));
            status.put("allowed", rateLimitService.isAllowed(pattern, limit, window));
            status.put("isDefault", true);
            endpoints.put(pattern, status);
        }
    }

    private long getCurrentCount(String key) {
        // 通过尝试消费但不实际消费来检查当前计数
        // 实际上 RateLimitService 内部不暴露计数，这里返回 0 表示不可见
        return 0;
    }

    /**
     * 清除某个端点的限流记录
     */
    @PostMapping("/clear/{endpoint}")
    public Result<Void> clearEndpoint(@PathVariable String endpoint) {
        rateLimitService.clear(endpoint);
        return Result.success(null);
    }

    /**
     * 清除所有限流记录
     */
    @PostMapping("/clear-all")
    public Result<Void> clearAll() {
        rateLimitService.clearAll();
        configs.clear();
        return Result.success(null);
    }

    // 内部配置类
    private static class RateLimitConfig {
        String endpoint;
        int limit;
        int windowSeconds;
        String algorithm = "sliding_window";
        
        public String toString() {
            return "RateLimitConfig{endpoint=" + endpoint + ", limit=" + limit + 
                   ", windowSeconds=" + windowSeconds + ", algorithm=" + algorithm + "}";
        }
    }
}
