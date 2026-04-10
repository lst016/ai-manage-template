package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_flow")
public class ChatbotFlow {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    @Column(name = "flow_key", unique = true, nullable = false)
    private String flowKey;
    private String status;
    private Integer version;
    
    @Column(columnDefinition = "JSON")
    private String variables;
    
    @Column(columnDefinition = "JSON")
    private String settings;
    
    private Integer executionCount;
    private Integer avgDurationMs;
    private BigDecimal successRate;
    private Boolean isActive;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getFlowKey() { return flowKey; }
    public String getStatus() { return status; }
    public Integer getVersion() { return version; }
    public String getVariables() { return variables; }
    public String getSettings() { return settings; }
    public Integer getExecutionCount() { return executionCount; }
    public Integer getAvgDurationMs() { return avgDurationMs; }
    public BigDecimal getSuccessRate() { return successRate; }
    public Boolean getIsActive() { return isActive; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setFlowKey(String flowKey) { this.flowKey = flowKey; }
    public void setStatus(String status) { this.status = status; }
    public void setVersion(Integer version) { this.version = version; }
    public void setVariables(String variables) { this.variables = variables; }
    public void setSettings(String settings) { this.settings = settings; }
    public void setExecutionCount(Integer executionCount) { this.executionCount = executionCount; }
    public void setAvgDurationMs(Integer avgDurationMs) { this.avgDurationMs = avgDurationMs; }
    public void setSuccessRate(BigDecimal successRate) { this.successRate = successRate; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
