package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_node")
public class ChatbotNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long flowId;
    @Column(name = "node_key", nullable = false)
    private String nodeKey;
    @Column(name = "node_type", nullable = false)
    private String nodeType;
    private Integer positionX;
    private Integer positionY;
    
    @Column(columnDefinition = "JSON")
    private String config;
    
    @Column(columnDefinition = "JSON")
    private String outputMapping;
    
    private String description;
    private Integer timeoutMs;
    private Integer retryCount;
    private Boolean isEnabled;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getFlowId() { return flowId; }
    public String getNodeKey() { return nodeKey; }
    public String getNodeType() { return nodeType; }
    public Integer getPositionX() { return positionX; }
    public Integer getPositionY() { return positionY; }
    public String getConfig() { return config; }
    public String getOutputMapping() { return outputMapping; }
    public String getDescription() { return description; }
    public Integer getTimeoutMs() { return timeoutMs; }
    public Integer getRetryCount() { return retryCount; }
    public Boolean getIsEnabled() { return isEnabled; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setFlowId(Long flowId) { this.flowId = flowId; }
    public void setNodeKey(String nodeKey) { this.nodeKey = nodeKey; }
    public void setNodeType(String nodeType) { this.nodeType = nodeType; }
    public void setPositionX(Integer positionX) { this.positionX = positionX; }
    public void setPositionY(Integer positionY) { this.positionY = positionY; }
    public void setConfig(String config) { this.config = config; }
    public void setOutputMapping(String outputMapping) { this.outputMapping = outputMapping; }
    public void setDescription(String description) { this.description = description; }
    public void setTimeoutMs(Integer timeoutMs) { this.timeoutMs = timeoutMs; }
    public void setRetryCount(Integer retryCount) { this.retryCount = retryCount; }
    public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
