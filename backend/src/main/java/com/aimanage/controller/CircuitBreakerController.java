package com.aimanage.controller;

import com.aimanage.entity.CircuitBreakerState;
import com.aimanage.repository.CircuitBreakerRepository;
import com.aimanage.service.CircuitBreakerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 熔断器控制器
 * 提供熔断器状态查询和重置功能
 */
@RestController
@RequestMapping("/api/system/circuit-breaker")
@CrossOrigin(origins = "*")
public class CircuitBreakerController {

    @Autowired
    private CircuitBreakerService circuitBreakerService;

    @Autowired
    private CircuitBreakerRepository circuitBreakerRepository;

    private static final DateTimeFormatter DF = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    /**
     * 获取所有熔断器状态列表
     */
    @GetMapping("/list")
    public Result<Map<String, Object>> listAll() {
        List<CircuitBreakerState> allStates = circuitBreakerRepository.findAll();
        
        Map<String, Object> result = new HashMap<>();
        
        // 按状态分类
        long closedCount = allStates.stream().filter(s -> CircuitBreakerState.STATE_CLOSED.equals(s.getState())).count();
        long openCount = allStates.stream().filter(s -> CircuitBreakerState.STATE_OPEN.equals(s.getState())).count();
        long halfOpenCount = allStates.stream().filter(s -> CircuitBreakerState.STATE_HALF_OPEN.equals(s.getState())).count();
        
        Map<String, Long> summary = new HashMap<>();
        summary.put("closed", closedCount);
        summary.put("open", openCount);
        summary.put("halfOpen", halfOpenCount);
        summary.put("total", (long) allStates.size());
        
        // 转换状态为 Map 列表
        Map<String, Object> details = new HashMap<>();
        for (CircuitBreakerState state : allStates) {
            details.put(state.getServiceName(), convertToMap(state));
        }
        
        result.put("summary", summary);
        result.put("breakers", details);
        result.put("timestamp", LocalDateTime.now().format(DF));
        
        return Result.success(result);
    }

    /**
     * 获取指定服务的熔断器状态
     */
    @GetMapping("/{serviceName}")
    public Result<Map<String, Object>> getServiceBreaker(@PathVariable String serviceName) {
        CircuitBreakerState state = circuitBreakerService.getOrCreate(serviceName);
        
        Map<String, Object> result = new HashMap<>();
        result.put("serviceName", serviceName);
        result.put("state", convertToMap(state));
        result.put("isOpen", circuitBreakerService.isOpen(serviceName));
        result.put("timestamp", LocalDateTime.now().format(DF));
        
        return Result.success(result);
    }

    /**
     * 重置指定服务的熔断器
     */
    @PostMapping("/{serviceName}/reset")
    public Result<Map<String, Object>> resetBreaker(@PathVariable String serviceName) {
        CircuitBreakerState state = circuitBreakerService.getOrCreate(serviceName);
        
        // 重置为 CLOSED 状态
        state.setState(CircuitBreakerState.STATE_CLOSED);
        state.setFailureCount(0);
        state.setSuccessCount(0);
        state.setLastStateChange(LocalDateTime.now());
        circuitBreakerRepository.save(state);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("serviceName", serviceName);
        result.put("previousState", state.getState());
        result.put("newState", CircuitBreakerState.STATE_CLOSED);
        result.put("resetAt", LocalDateTime.now().format(DF));
        
        return Result.success(result);
    }

    /**
     * 更新熔断器配置
     */
    @PutMapping("/{serviceName}/config")
    public Result<Map<String, Object>> updateConfig(
            @PathVariable String serviceName,
            @RequestBody Map<String, Object> req) {
        
        CircuitBreakerState state = circuitBreakerService.getOrCreate(serviceName);
        
        if (req.containsKey("thresholdFailure")) {
            state.setThresholdFailure(((Number) req.get("thresholdFailure")).intValue());
        }
        if (req.containsKey("thresholdSuccess")) {
            state.setThresholdSuccess(((Number) req.get("thresholdSuccess")).intValue());
        }
        if (req.containsKey("timeoutSeconds")) {
            state.setTimeoutSeconds(((Number) req.get("timeoutSeconds")).intValue());
        }
        
        circuitBreakerRepository.save(state);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("serviceName", serviceName);
        result.put("config", convertToMap(state));
        
        return Result.success(result);
    }

    /**
     * 手动触发熔断（用于测试）
     */
    @PostMapping("/{serviceName}/trip")
    public Result<Map<String, Object>> tripBreaker(@PathVariable String serviceName) {
        circuitBreakerService.recordFailure(serviceName);
        
        CircuitBreakerState state = circuitBreakerService.getOrCreate(serviceName);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("serviceName", serviceName);
        result.put("currentState", state.getState());
        result.put("failureCount", state.getFailureCount());
        
        return Result.success(result);
    }

    /**
     * 将实体转换为 Map
     */
    private Map<String, Object> convertToMap(CircuitBreakerState state) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", state.getId());
        map.put("serviceName", state.getServiceName());
        map.put("state", state.getState());
        map.put("failureCount", state.getFailureCount());
        map.put("successCount", state.getSuccessCount());
        map.put("thresholdFailure", state.getThresholdFailure());
        map.put("thresholdSuccess", state.getThresholdSuccess());
        map.put("timeoutSeconds", state.getTimeoutSeconds());
        map.put("lastFailureTime", state.getLastFailureTime() != null ? state.getLastFailureTime().format(DF) : null);
        map.put("lastStateChange", state.getLastStateChange() != null ? state.getLastStateChange().format(DF) : null);
        return map;
    }
}
