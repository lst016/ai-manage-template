package com.aimanage.service;

import com.aimanage.entity.UserRecommendation;
import com.aimanage.repository.UserRecommendationRepository;
import com.aimanage.repository.AiQueryLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class RecommendationService {
    
    @Autowired
    private UserRecommendationRepository recommendationRepository;
    
    @Autowired
    private AiQueryLogRepository queryLogRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public List<UserRecommendation> getRecommendations(Long userId, String type, int limit) {
        List<UserRecommendation> recommendations;
        
        if (type != null && !type.isEmpty()) {
            recommendations = recommendationRepository.findByUserIdAndClickedFalseOrderByCreatedAtDesc(userId);
            recommendations.removeIf(r -> !type.equals(r.getRecommendType()));
        } else {
            recommendations = recommendationRepository.findByUserIdAndClickedFalseOrderByCreatedAtDesc(userId);
        }
        
        if (recommendations.size() > limit) {
            recommendations = recommendations.subList(0, limit);
        }
        
        return recommendations;
    }
    
    public void recordClick(Long recommendationId) {
        recommendationRepository.findById(recommendationId).ifPresent(r -> {
            r.setClicked(true);
            recommendationRepository.save(r);
        });
    }
    
    public void generateRecommendations(Long userId) {
        // 统计高频查询的表
        List<Object[]> tableStats = queryLogRepository.findTableUsageStats();
        
        for (Object[] stat : tableStats) {
            String tableName = (String) stat[0];
            Long count = (Long) stat[1];
            
            if (count >= 3) {
                UserRecommendation rec = new UserRecommendation();
                rec.setUserId(userId);
                rec.setRecommendType("frequently_used_table");
                rec.setRecommendItem(tableName);
                rec.setRecommendReason("您已查询该表 " + count + " 次");
                
                Map<String, Object> context = new HashMap<>();
                context.put("count", count);
                try {
                    rec.setContextJson(objectMapper.writeValueAsString(context));
                } catch (Exception e) {
                    rec.setContextJson("{}");
                }
                
                recommendationRepository.save(rec);
            }
        }
    }
    
    public List<Map<String, Object>> getDashboardStats() {
        List<Map<String, Object>> stats = new ArrayList<>();
        
        List<Object[]> tableStats = queryLogRepository.findTableUsageStats();
        for (Object[] stat : tableStats) {
            Map<String, Object> item = new HashMap<>();
            item.put("tableName", stat[0]);
            item.put("count", stat[1]);
            stats.add(item);
        }
        
        return stats;
    }
}
