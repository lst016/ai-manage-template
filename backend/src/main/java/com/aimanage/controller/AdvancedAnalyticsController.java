package com.aimanage.controller;

import com.aimanage.service.AdvancedAnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

/**
 * 高级分析 Controller
 */
@RestController
@RequestMapping("/api/analytics")
public class AdvancedAnalyticsController {
    
    @Autowired
    private AdvancedAnalyticsService analyticsService;
    
    /**
     * 趋势分析
     */
    @GetMapping("/trend/{tableName}")
    public Map<String, Object> getTrendAnalysis(
            @PathVariable String tableName,
            @RequestParam(required = false, defaultValue = "7d") String timeRange) {
        return analyticsService.getTrendAnalysis(tableName, timeRange);
    }
    
    /**
     * 异常摘要
     */
    @GetMapping("/anomaly-summary")
    public Map<String, Object> getAnomalySummary(
            @RequestParam(required = false, defaultValue = "0") Long tenantId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return analyticsService.getAnomalySummary(tenantId, startDate, endDate);
    }
    
    /**
     * 用量预测
     */
    @GetMapping("/forecast/{tenantId}")
    public Map<String, Object> getUsageForecast(
            @PathVariable Long tenantId,
            @RequestParam(required = false, defaultValue = "7") Integer days) {
        return analyticsService.getUsageForecast(tenantId, days);
    }
    
    /**
     * 生成洞察
     */
    @GetMapping("/insights/{tableName}")
    public Map<String, Object> generateInsights(
            @PathVariable String tableName,
            @RequestParam(required = false) Object data) {
        return analyticsService.generateInsights(tableName, data);
    }
}
