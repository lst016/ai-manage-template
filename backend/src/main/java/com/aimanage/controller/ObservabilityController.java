package com.aimanage.controller;

import com.aimanage.entity.AlertEvent;
import com.aimanage.entity.MetricDefinition;
import com.aimanage.service.ObservabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * 可观测性控制器 - 指标管理
 */
@RestController
@RequestMapping("/api/observability")
@CrossOrigin(origins = "*")
public class ObservabilityController {
    
    @Autowired
    private ObservabilityService observabilityService;
    
    /**
     * 获取指标列表
     */
    @GetMapping("/metrics")
    public Result<List<MetricDefinition>> listMetrics() {
        return Result.success(observabilityService.getMetrics());
    }
    
    /**
     * 获取单个指标
     */
    @GetMapping("/metrics/{id}")
    public Result<MetricDefinition> getMetric(@PathVariable Long id) {
        return Result.success(observabilityService.getMetricById(id));
    }
    
    /**
     * 创建指标
     */
    @PostMapping("/metrics")
    public Result<MetricDefinition> createMetric(@RequestBody MetricDefinition metric) {
        MetricDefinition created = observabilityService.createMetric(metric);
        return Result.success(created);
    }
    
    /**
     * 更新指标
     */
    @PutMapping("/metrics/{id}")
    public Result<MetricDefinition> updateMetric(@PathVariable Long id, @RequestBody MetricDefinition metric) {
        MetricDefinition updated = observabilityService.updateMetric(id, metric);
        return Result.success(updated);
    }
    
    /**
     * 删除指标
     */
    @DeleteMapping("/metrics/{id}")
    public Result<Void> deleteMetric(@PathVariable Long id) {
        observabilityService.deleteMetric(id);
        return Result.success(null);
    }
    
    /**
     * 手动评估指标
     */
    @PostMapping("/evaluate")
    public Result<List<AlertEvent>> evaluateMetric(@RequestBody Map<String, Object> request) {
        String metricKey = (String) request.get("metricKey");
        Double value = ((Number) request.get("value")).doubleValue();
        
        if (metricKey == null || metricKey.isEmpty()) {
            return Result.error("metricKey不能为空");
        }
        if (value == null) {
            return Result.error("value不能为空");
        }
        
        List<AlertEvent> triggeredEvents = observabilityService.evaluateAlerts(metricKey, value);
        return Result.success(triggeredEvents);
    }
}
