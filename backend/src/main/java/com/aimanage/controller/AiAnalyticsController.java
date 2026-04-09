package com.aimanage.controller;

import com.aimanage.entity.AiInsight;
import com.aimanage.entity.AnalysisJob;
import com.aimanage.service.AiAnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-analytics")
public class AiAnalyticsController {

    @Autowired
    private AiAnalyticsService aiAnalyticsService;

    @GetMapping("/analyze/{tableName}")
    public ResponseEntity<Map<String, Object>> analyzeTable(
            @PathVariable String tableName,
            @RequestParam(defaultValue = "0") Long userId) {
        Map<String, Object> result = aiAnalyticsService.analyzeTable(tableName, userId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/report/{tableName}")
    public ResponseEntity<String> generateReport(
            @PathVariable String tableName,
            @RequestParam(required = false) Map<String, Object> filters,
            @RequestParam(defaultValue = "0") Long userId) {
        String report = aiAnalyticsService.generateReport(tableName, filters, userId);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/insights")
    public ResponseEntity<List<AiInsight>> getInsights(
            @RequestParam(defaultValue = "0") Long userId,
            @RequestParam(required = false) String tableName) {
        List<AiInsight> insights = aiAnalyticsService.getInsights(userId, tableName);
        return ResponseEntity.ok(insights);
    }

    @GetMapping("/insights/unread")
    public ResponseEntity<List<AiInsight>> getUnreadInsights(
            @RequestParam(defaultValue = "0") Long userId) {
        List<AiInsight> insights = aiAnalyticsService.getUnreadInsights(userId);
        return ResponseEntity.ok(insights);
    }

    @PutMapping("/insight/{id}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(@PathVariable Long id) {
        Map<String, Object> result = aiAnalyticsService.markAsRead(id);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<AnalysisJob>> getAnalysisJobs() {
        List<AnalysisJob> jobs = aiAnalyticsService.getAnalysisJobs();
        return ResponseEntity.ok(jobs);
    }
}
