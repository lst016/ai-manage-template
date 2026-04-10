package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_message")
public class ChatbotMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long sessionId;
    private Long nodeId;
    @Column(nullable = false)
    private String direction;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    private String contentType;
    
    @Column(columnDefinition = "JSON")
    private String metadata;
    
    private Boolean isError;
    private Integer latencyMs;
    private Long userId;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getSessionId() { return sessionId; }
    public Long getNodeId() { return nodeId; }
    public String getDirection() { return direction; }
    public String getContent() { return content; }
    public String getContentType() { return contentType; }
    public String getMetadata() { return metadata; }
    public Boolean getIsError() { return isError; }
    public Integer getLatencyMs() { return latencyMs; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
    public void setNodeId(Long nodeId) { this.nodeId = nodeId; }
    public void setDirection(String direction) { this.direction = direction; }
    public void setContent(String content) { this.content = content; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public void setMetadata(String metadata) { this.metadata = metadata; }
    public void setIsError(Boolean isError) { this.isError = isError; }
    public void setLatencyMs(Integer latencyMs) { this.latencyMs = latencyMs; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
