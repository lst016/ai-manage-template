package com.aimanage.service;

import com.aimanage.entity.AnomalyEvent;
import com.aimanage.repository.AnomalyEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 异常检测服务
 */
@Service
public class AnomalyDetectionService {
    
    @Autowired
    private AnomalyEventRepository anomalyRepository;
    
    /**
     * 检测异常
     */
    public List<AnomalyEvent> detectAnomalies(String metricType, List<Double> values) {
        List<AnomalyEvent> anomalies = new ArrayList<>();
        
        if (values == null || values.isEmpty()) {
            return anomalies;
        }
        
        // 简单异常检测：基于统计方法
        double mean = values.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double stdDev = calculateStdDev(values, mean);
        double threshold = mean + 2 * stdDev;
        
        for (int i = 0; i < values.size(); i++) {
            double value = values.get(i);
            if (value > threshold) {
                AnomalyEvent event = new AnomalyEvent();
                event.setMetricType(metricType);
                event.setMetricValue(value);
                event.setThreshold(threshold);
                event.setAnomalyScore((value - threshold) / stdDev);
                event.setDetectedAt(LocalDateTime.now());
                event.setSeverity(calculateSeverity(event.getAnomalyScore()));
                event.setDescription("检测到 " + metricType + " 异常，值: " + value + ", 阈值: " + threshold);
                event.setMetadata("{\"index\":" + i + ",\"deviation\":" + (value - mean) / stdDev + "}");
                anomalies.add(anomalyRepository.save(event));
            }
        }
        
        return anomalies;
    }
    
    /**
     * 获取异常事件
     */
    public List<AnomalyEvent> getAnomalyEvents(Long tenantId, LocalDateTime startDate, LocalDateTime endDate) {
        return anomalyRepository.findByTenantIdAndDetectedAtBetween(tenantId, startDate, endDate);
    }
    
    /**
     * 解决异常
     */
    public AnomalyEvent resolveAnomaly(Long eventId) {
        AnomalyEvent event = anomalyRepository.findById(eventId).orElse(null);
        if (event != null) {
            event.setResolvedAt(LocalDateTime.now());
            return anomalyRepository.save(event);
        }
        return null;
    }
    
    /**
     * 获取异常统计
     */
    public Map<String, Object> getAnomalyStats(Long tenantId) {
        List<AnomalyEvent> allEvents = anomalyRepository.findAll();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", allEvents.size());
        stats.put("highSeverity", allEvents.stream().filter(e -> e.getSeverity() == AnomalyEvent.AnomalySeverity.HIGH).count());
        stats.put("mediumSeverity", allEvents.stream().filter(e -> e.getSeverity() == AnomalyEvent.AnomalySeverity.MEDIUM).count());
        stats.put("lowSeverity", allEvents.stream().filter(e -> e.getSeverity() == AnomalyEvent.AnomalySeverity.LOW).count());
        stats.put("resolvedCount", allEvents.stream().filter(e -> e.getResolvedAt() != null).count());
        stats.put("unresolvedCount", allEvents.stream().filter(e -> e.getResolvedAt() == null).count());
        
        return stats;
    }
    
    private double calculateStdDev(List<Double> values, double mean) {
        double variance = values.stream()
            .mapToDouble(v -> Math.pow(v - mean, 2))
            .average()
            .orElse(0);
        return Math.sqrt(variance);
    }
    
    private AnomalyEvent.AnomalySeverity calculateSeverity(double anomalyScore) {
        if (anomalyScore > 4) return AnomalyEvent.AnomalySeverity.HIGH;
        if (anomalyScore > 2) return AnomalyEvent.AnomalySeverity.MEDIUM;
        return AnomalyEvent.AnomalySeverity.LOW;
    }
}
