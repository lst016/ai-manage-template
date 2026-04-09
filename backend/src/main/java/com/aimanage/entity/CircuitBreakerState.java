package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 熔断器状态实体
 */
@Entity
@Table(name = "sys_circuit_breaker_state")
public class CircuitBreakerState {
    
    public static final String STATE_CLOSED = "CLOSED";
    public static final String STATE_OPEN = "OPEN";
    public static final String STATE_HALF_OPEN = "HALF_OPEN";
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "service_name", nullable = false, unique = true, length = 100)
    private String serviceName;
    
    @Column(name = "state", nullable = false, length = 20)
    private String state = STATE_CLOSED;
    
    @Column(name = "failure_count")
    private Integer failureCount = 0;
    
    @Column(name = "success_count")
    private Integer successCount = 0;
    
    @Column(name = "last_failure_time")
    private LocalDateTime lastFailureTime;
    
    @Column(name = "last_state_change")
    private LocalDateTime lastStateChange;
    
    @Column(name = "threshold_failure")
    private Integer thresholdFailure = 5;
    
    @Column(name = "threshold_success")
    private Integer thresholdSuccess = 3;
    
    @Column(name = "timeout_seconds")
    private Integer timeoutSeconds = 30;
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    
    public Integer getFailureCount() { return failureCount; }
    public void setFailureCount(Integer failureCount) { this.failureCount = failureCount; }
    
    public Integer getSuccessCount() { return successCount; }
    public void setSuccessCount(Integer successCount) { this.successCount = successCount; }
    
    public LocalDateTime getLastFailureTime() { return lastFailureTime; }
    public void setLastFailureTime(LocalDateTime lastFailureTime) { this.lastFailureTime = lastFailureTime; }
    
    public LocalDateTime getLastStateChange() { return lastStateChange; }
    public void setLastStateChange(LocalDateTime lastStateChange) { this.lastStateChange = lastStateChange; }
    
    public Integer getThresholdFailure() { return thresholdFailure; }
    public void setThresholdFailure(Integer thresholdFailure) { this.thresholdFailure = thresholdFailure; }
    
    public Integer getThresholdSuccess() { return thresholdSuccess; }
    public void setThresholdSuccess(Integer thresholdSuccess) { this.thresholdSuccess = thresholdSuccess; }
    
    public Integer getTimeoutSeconds() { return timeoutSeconds; }
    public void setTimeoutSeconds(Integer timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }
}