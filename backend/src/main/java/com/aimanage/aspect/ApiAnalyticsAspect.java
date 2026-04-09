package com.aimanage.aspect;

import com.aimanage.repository.ApiAnalyticsRepository;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class ApiAnalyticsAspect {
    private final ApiAnalyticsRepository repository;
    
    public ApiAnalyticsAspect(ApiAnalyticsRepository repository) {
        this.repository = repository;
    }
    
    @Pointcut("execution(* com.aimanage.controller..*.*(..))")
    public void controllerMethods() {}
    
    @Around("controllerMethods()")
    public Object trackApiCall(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        String endpoint = joinPoint.getSignature().getDeclaringType().getSimpleName() + "." + joinPoint.getSignature().getName();
        String method = joinPoint.getArgs().length > 0 ? "API" : "API";
        
        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - start;
            updateStats(endpoint, method, duration, false);
            return result;
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - start;
            updateStats(endpoint, method, duration, true);
            throw e;
        }
    }
    
    private void updateStats(String endpoint, String method, long duration, boolean isError) {
        try {
            java.time.LocalDate today = java.time.LocalDate.now();
            java.time.LocalDateTime now = java.time.LocalDateTime.now();
            
            var existing = repository.findByEndpointAndStatDate(endpoint, today);
            
            if (existing.isPresent()) {
                var stats = existing.get();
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
                stats.setLastCalledAt(now);
                repository.save(stats);
            } else {
                var stats = new com.aimanage.entity.ApiAnalytics();
                stats.setEndpoint(endpoint);
                stats.setMethod(method);
                stats.setCallCount(1L);
                stats.setErrorCount(isError ? 1L : 0L);
                stats.setTotalResponseTimeMs(duration);
                stats.setAvgResponseTimeMs(duration);
                stats.setMaxResponseTimeMs(duration);
                stats.setMinResponseTimeMs(duration);
                stats.setLastCalledAt(now);
                stats.setStatDate(today);
                repository.save(stats);
            }
        } catch (Exception ignored) {
            // Don't let analytics failures affect main flow
        }
    }
}
