package com.aimanage.controller;

import com.aimanage.entity.ApiAnalytics;
import com.aimanage.service.ApiAnalyticsService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class ApiAnalyticsController {
    private final ApiAnalyticsService service;
    
    public ApiAnalyticsController(ApiAnalyticsService service) {
        this.service = service;
    }
    
    @GetMapping("/overview")
    public Map<String, Object> overview() {
        return service.getOverview();
    }
    
    @GetMapping("/endpoints")
    public List<ApiAnalytics> endpoints() {
        return service.list();
    }
    
    @GetMapping("/history")
    public List<ApiAnalytics> history(@RequestParam(defaultValue = "7") int days) {
        return service.findHistory(days);
    }
    
    @GetMapping("/date/{date}")
    public List<ApiAnalytics> byDate(@PathVariable String date) {
        return service.findByDate(java.time.LocalDate.parse(date));
    }
}
