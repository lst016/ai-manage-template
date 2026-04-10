package com.aimanage.controller;

import com.aimanage.entity.AnomalyEvent;
import com.aimanage.service.AnomalyDetectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 异常检测 Controller
 */
@RestController
@RequestMapping("/api/anomaly")
public class AnomalyDetectionController {
    
    @Autowired
    private AnomalyDetectionService anomalyService;
    
    /**
     * 检测异常
     */
    @PostMapping("/detect")
    public List<AnomalyEvent> detectAnomalies(@RequestBody Map<String, Object> request) {
        String metricType = (String) request.get("metricType");
        @SuppressWarnings("unchecked")
        List<Double> values = (List<Double>) request.get("values");
        return anomalyService.detectAnomalies(metricType, values);
    }
    
    /**
     * 获取异常事件列表
     */
    @GetMapping("/events")
    public List<AnomalyEvent> getAnomalyEvents(
            @RequestParam(required = false, defaultValue = "0") Long tenantId,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        if (startDate == null) startDate = LocalDateTime.now().minusDays(7);
        if (endDate == null) endDate = LocalDateTime.now();
        return anomalyService.getAnomalyEvents(tenantId, startDate, endDate);
    }
    
    /**
     * 解决异常
     */
    @PutMapping("/event/{id}/resolve")
    public AnomalyEvent resolveAnomaly(@PathVariable Long id) {
        return anomalyService.resolveAnomaly(id);
    }
    
    /**
     * 获取异常统计
     */
    @GetMapping("/stats")
    public Map<String, Object> getAnomalyStats(
            @RequestParam(required = false, defaultValue = "0") Long tenantId) {
        return anomalyService.getAnomalyStats(tenantId);
    }
}
