package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_edge")
public class ChatbotEdge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long flowId;
    private Long sourceNodeId;
    private Long targetNodeId;
    private String edgeType;
    private String conditionExpr;
    private Boolean isEnabled;
    private Integer positionX;
    private Integer positionY;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getFlowId() { return flowId; }
    public Long getSourceNodeId() { return sourceNodeId; }
    public Long getTargetNodeId() { return targetNodeId; }
    public String getEdgeType() { return edgeType; }
    public String getConditionExpr() { return conditionExpr; }
    public Boolean getIsEnabled() { return isEnabled; }
    public Integer getPositionX() { return positionX; }
    public Integer getPositionY() { return positionY; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setFlowId(Long flowId) { this.flowId = flowId; }
    public void setSourceNodeId(Long sourceNodeId) { this.sourceNodeId = sourceNodeId; }
    public void setTargetNodeId(Long targetNodeId) { this.targetNodeId = targetNodeId; }
    public void setEdgeType(String edgeType) { this.edgeType = edgeType; }
    public void setConditionExpr(String conditionExpr) { this.conditionExpr = conditionExpr; }
    public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    public void setPositionX(Integer positionX) { this.positionX = positionX; }
    public void setPositionY(Integer positionY) { this.positionY = positionY; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
