package com.aimanage.controller;

import com.aimanage.entity.UserRecommendation;
import com.aimanage.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendation")
@CrossOrigin(origins = "*")
public class RecommendationController {
    
    @Autowired
    private RecommendationService recommendationService;
    
    @GetMapping("/list")
    public List<UserRecommendation> getRecommendations(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "10") int limit) {
        return recommendationService.getRecommendations(userId != null ? userId : 0L, type, limit);
    }
    
    @PostMapping("/click")
    public Map<String, Object> recordClick(@RequestParam Long id) {
        recommendationService.recordClick(id);
        return Map.of("success", true);
    }
    
    @PostMapping("/generate")
    public Map<String, Object> generateRecommendations(@RequestParam(required = false) Long userId) {
        recommendationService.generateRecommendations(userId != null ? userId : 0L);
        return Map.of("success", true);
    }
    
    @GetMapping("/stats")
    public List<Map<String, Object>> getDashboardStats() {
        return recommendationService.getDashboardStats();
    }
}
