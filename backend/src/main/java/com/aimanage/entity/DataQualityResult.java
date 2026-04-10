package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_quality_result")
public class DataQualityResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long ruleId;
    private LocalDateTime checkAt;
    @Column(nullable = false)
    private String status;
    private BigDecimal score;
    private Long totalCount;
    private Long passCount;
    private Long failCount;
    private BigDecimal failPercentage;
    private String errorMessage;
    private Integer executionTimeMs;
    private Long userId;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getRuleId() { return ruleId; }
    public LocalDateTime getCheckAt() { return checkAt; }
    public String getStatus() { return status; }
    public BigDecimal getScore() { return score; }
    public Long getTotalCount() { return totalCount; }
    public Long getPassCount() { return passCount; }
    public Long getFailCount() { return failCount; }
    public BigDecimal getFailPercentage() { return failPercentage; }
    public String getErrorMessage() { return errorMessage; }
    public Integer getExecutionTimeMs() { return executionTimeMs; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setRuleId(Long ruleId) { this.ruleId = ruleId; }
    public void setCheckAt(LocalDateTime checkAt) { this.checkAt = checkAt; }
    public void setStatus(String status) { this.status = status; }
    public void setScore(BigDecimal score) { this.score = score; }
    public void setTotalCount(Long totalCount) { this.totalCount = totalCount; }
    public void setPassCount(Long passCount) { this.passCount = passCount; }
    public void setFailCount(Long failCount) { this.failCount = failCount; }
    public void setFailPercentage(BigDecimal failPercentage) { this.failPercentage = failPercentage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public void setExecutionTimeMs(Integer executionTimeMs) { this.executionTimeMs = executionTimeMs; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
