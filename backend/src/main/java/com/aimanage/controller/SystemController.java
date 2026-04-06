package com.aimanage.controller;

import com.aimanage.service.CacheService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import jakarta.annotation.PostConstruct;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.ThreadMXBean;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/system")
public class SystemController {

    @Autowired
    private CacheService cacheService;

    private final AtomicLong requestCount = new AtomicLong(0);
    private final MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
    private final ThreadMXBean threadBean = ManagementFactory.getThreadMXBean();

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

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("timestamp", System.currentTimeMillis());
        return health;
    }
}
