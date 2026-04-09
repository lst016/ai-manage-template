package com.aimanage.service;

import com.aimanage.entity.ApiAnalytics;
import com.aimanage.repository.ApiAnalyticsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ApiAnalyticsService {
    private final ApiAnalyticsRepository repository;
    
    public ApiAnalyticsService(ApiAnalyticsRepository repository) {
        this.repository = repository;
    }
    
    public List<ApiAnalytics> list() { return repository.findAll(); }
    
    public List<ApiAnalytics> findByDate(LocalDate date) {
        return repository.findByStatDate(date);
    }
    
    public List<ApiAnalytics> findHistory(int days) {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(days);
        return repository.findByStatDateBetween(start, end);
    }
    
    @Transactional
    public void updateStats(String endpoint, String method, long duration, boolean isError) {
        LocalDate today = LocalDate.now();
        Optional<ApiAnalytics> existing = repository.findByEndpointAndStatDate(endpoint, today);
        
        ApiAnalytics stats;
        if (existing.isPresent()) {
            stats = existing.get();
            stats.setCallCount(stats.getCallCount() + 1);
            if (isError) {
                stats.setErrorCount(stats.getErrorCount() + 1);
            }
            stats.setTotalResponseTimeMs(stats.getTotalResponseTimeMs() + duration);
            stats.setAvgResponseTimeMs(stats.getTotalResponseTimeMs() / stats.getCallCount());
            if (duration > stats.getMaxResponseTimeMs()) {
                stats.setMaxResponseTimeMs(duration);
            }
            if (stats.getMinResponseTimeMs() == 0 || duration < stats.getMinResponseTimeMs()) {
                stats.setMinResponseTimeMs(duration);
            }
            stats.setLastCalledAt(LocalDateTime.now());
        } else {
            stats = new ApiAnalytics();
            stats.setEndpoint(endpoint);
            stats.setMethod(method);
            stats.setCallCount(1L);
            stats.setErrorCount(isError ? 1L : 0L);
            stats.setTotalResponseTimeMs(duration);
            stats.setAvgResponseTimeMs(duration);
            stats.setMaxResponseTimeMs(duration);
            stats.setMinResponseTimeMs(duration);
            stats.setLastCalledAt(LocalDateTime.now());
            stats.setStatDate(today);
        }
        
        repository.save(stats);
    }
    
    public Map<String, Object> getOverview() {
        LocalDate today = LocalDate.now();
        Long totalCalls = repository.sumCallCountByDate(today);
        Long totalErrors = repository.sumErrorCountByDate(today);
        
        return Map.of(
            "date", today.toString(),
            "totalCalls", totalCalls != null ? totalCalls : 0L,
            "totalErrors", totalErrors != null ? totalErrors : 0L,
            "errorRate", totalCalls != null && totalCalls > 0 
                ? (double) (totalErrors != null ? totalErrors : 0) / totalCalls * 100 
                : 0.0
        );
    }
}
