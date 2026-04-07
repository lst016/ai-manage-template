package com.aimanage.controller;

import com.aimanage.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/report")
public class ReportController {

    @Autowired
    private ReportService reportService;

    /**
     * 生成数据分析报告
     */
    @PostMapping("/generate")
    public ResponseEntity<?> generateReport(@RequestBody ReportRequest request) {
        try {
            ReportService.ReportResult result = reportService.generateReport(
                request.getTableName(),
                request.getFilters(),
                request.getTimeRange()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * 导出报告 (Markdown格式下载)
     */
    @GetMapping("/export/{tableName}")
    public ResponseEntity<?> exportReport(
            @PathVariable String tableName,
            @RequestParam(required = false) Map<String, Object> filters,
            @RequestParam(required = false) String timeRange
    ) {
        try {
            ReportService.ReportResult result = reportService.generateReport(tableName, filters, timeRange);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.TEXT_PLAIN);
            headers.setContentDispositionFormData("attachment", tableName + "-report.md");

            return new ResponseEntity<>(result.getMarkdown(), headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    public static class ReportRequest {
        private String tableName;
        private Map<String, Object> filters;
        private String timeRange;

        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
        public Map<String, Object> getFilters() { return filters; }
        public void setFilters(Map<String, Object> filters) { this.filters = filters; }
        public String getTimeRange() { return timeRange; }
        public void setTimeRange(String timeRange) { this.timeRange = timeRange; }
    }
}
