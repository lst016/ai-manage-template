package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_ai_agent")
public class AiAgent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    private String modelKey;
    private String systemPrompt;
    private String tools;
    private String knowledgeBaseIds;
    private Boolean isActive;
    private Integer executionCount;
    private BigDecimal successRate;
    private Integer avgDurationMs;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getModelKey() { return modelKey; }
    public String getSystemPrompt() { return systemPrompt; }
    public String getTools() { return tools; }
    public String getKnowledgeBaseIds() { return knowledgeBaseIds; }
    public Boolean getIsActive() { return isActive; }
    public Integer getExecutionCount() { return executionCount; }
    public BigDecimal getSuccessRate() { return successRate; }
    public Integer getAvgDurationMs() { return avgDurationMs; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setModelKey(String modelKey) { this.modelKey = modelKey; }
    public void setSystemPrompt(String systemPrompt) { this.systemPrompt = systemPrompt; }
    public void setTools(String tools) { this.tools = tools; }
    public void setKnowledgeBaseIds(String knowledgeBaseIds) { this.knowledgeBaseIds = knowledgeBaseIds; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setExecutionCount(Integer executionCount) { this.executionCount = executionCount; }
    public void setSuccessRate(BigDecimal successRate) { this.successRate = successRate; }
    public void setAvgDurationMs(Integer avgDurationMs) { this.avgDurationMs = avgDurationMs; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
