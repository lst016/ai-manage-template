package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_intent")
public class ChatbotIntent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long flowId;
    @Column(name = "intent_key", nullable = false)
    private String intentKey;
    private String intentName;
    private String description;
    
    @Column(nullable = false, columnDefinition = "JSON")
    private String patterns;
    
    private Integer priority;
    
    @Column(columnDefinition = "JSON")
    private String requiredEntities;
    
    private String responseTemplate;
    
    @Column(columnDefinition = "JSON")
    private String actionConfig;
    
    private Boolean isActive;
    private Integer matchCount;
    private Integer successCount;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getFlowId() { return flowId; }
    public String getIntentKey() { return intentKey; }
    public String getIntentName() { return intentName; }
    public String getDescription() { return description; }
    public String getPatterns() { return patterns; }
    public Integer getPriority() { return priority; }
    public String getRequiredEntities() { return requiredEntities; }
    public String getResponseTemplate() { return responseTemplate; }
    public String getActionConfig() { return actionConfig; }
    public Boolean getIsActive() { return isActive; }
    public Integer getMatchCount() { return matchCount; }
    public Integer getSuccessCount() { return successCount; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setFlowId(Long flowId) { this.flowId = flowId; }
    public void setIntentKey(String intentKey) { this.intentKey = intentKey; }
    public void setIntentName(String intentName) { this.intentName = intentName; }
    public void setDescription(String description) { this.description = description; }
    public void setPatterns(String patterns) { this.patterns = patterns; }
    public void setPriority(Integer priority) { this.priority = priority; }
    public void setRequiredEntities(String requiredEntities) { this.requiredEntities = requiredEntities; }
    public void setResponseTemplate(String responseTemplate) { this.responseTemplate = responseTemplate; }
    public void setActionConfig(String actionConfig) { this.actionConfig = actionConfig; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setMatchCount(Integer matchCount) { this.matchCount = matchCount; }
    public void setSuccessCount(Integer successCount) { this.successCount = successCount; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
