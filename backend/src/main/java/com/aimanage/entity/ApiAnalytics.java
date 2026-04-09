package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_api_analytics")
public class ApiAnalytics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "endpoint", nullable = false, length = 256)
    private String endpoint;
    
    @Column(name = "method", length = 16)
    private String method;
    
    @Column(name = "call_count")
    private Long callCount = 0L;
    
    @Column(name = "error_count")
    private Long errorCount = 0L;
    
    @Column(name = "total_response_time_ms")
    private Long totalResponseTimeMs = 0L;
    
    @Column(name = "avg_response_time_ms")
    private Long avgResponseTimeMs = 0L;
    
    @Column(name = "max_response_time_ms")
    private Long maxResponseTimeMs = 0L;
    
    @Column(name = "min_response_time_ms")
    private Long minResponseTimeMs = 0L;
    
    @Column(name = "last_called_at")
    private LocalDateTime lastCalledAt;
    
    @Column(name = "stat_date")
    private LocalDate statDate;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEndpoint() { return endpoint; }
    public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
    public Long getCallCount() { return callCount; }
    public void setCallCount(Long callCount) { this.callCount = callCount; }
    public Long getErrorCount() { return errorCount; }
    public void setErrorCount(Long errorCount) { this.errorCount = errorCount; }
    public Long getTotalResponseTimeMs() { return totalResponseTimeMs; }
    public void setTotalResponseTimeMs(Long totalResponseTimeMs) { this.totalResponseTimeMs = totalResponseTimeMs; }
    public Long getAvgResponseTimeMs() { return avgResponseTimeMs; }
    public void setAvgResponseTimeMs(Long avgResponseTimeMs) { this.avgResponseTimeMs = avgResponseTimeMs; }
    public Long getMaxResponseTimeMs() { return maxResponseTimeMs; }
    public void setMaxResponseTimeMs(Long maxResponseTimeMs) { this.maxResponseTimeMs = maxResponseTimeMs; }
    public Long getMinResponseTimeMs() { return minResponseTimeMs; }
    public void setMinResponseTimeMs(Long minResponseTimeMs) { this.minResponseTimeMs = minResponseTimeMs; }
    public LocalDateTime getLastCalledAt() { return lastCalledAt; }
    public void setLastCalledAt(LocalDateTime lastCalledAt) { this.lastCalledAt = lastCalledAt; }
    public LocalDate getStatDate() { return statDate; }
    public void setStatDate(LocalDate statDate) { this.statDate = statDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
