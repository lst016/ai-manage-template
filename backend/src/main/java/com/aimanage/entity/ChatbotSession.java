package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_session")
public class ChatbotSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "session_key", unique = true, nullable = false)
    private String sessionKey;
    private Long flowId;
    private Long userId;
    private String userName;
    private String channel;
    
    @Column(columnDefinition = "JSON")
    private String context;
    
    private Long currentNodeId;
    
    @Column(columnDefinition = "JSON")
    private String variables;
    
    private String status;
    private Integer messageCount;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private Integer durationSeconds;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getSessionKey() { return sessionKey; }
    public Long getFlowId() { return flowId; }
    public Long getUserId() { return userId; }
    public String getUserName() { return userName; }
    public String getChannel() { return channel; }
    public String getContext() { return context; }
    public Long getCurrentNodeId() { return currentNodeId; }
    public String getVariables() { return variables; }
    public String getStatus() { return status; }
    public Integer getMessageCount() { return messageCount; }
    public LocalDateTime getStartAt() { return startAt; }
    public LocalDateTime getEndAt() { return endAt; }
    public Integer getDurationSeconds() { return durationSeconds; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setSessionKey(String sessionKey) { this.sessionKey = sessionKey; }
    public void setFlowId(Long flowId) { this.flowId = flowId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setUserName(String userName) { this.userName = userName; }
    public void setChannel(String channel) { this.channel = channel; }
    public void setContext(String context) { this.context = context; }
    public void setCurrentNodeId(Long currentNodeId) { this.currentNodeId = currentNodeId; }
    public void setVariables(String variables) { this.variables = variables; }
    public void setStatus(String status) { this.status = status; }
    public void setMessageCount(Integer messageCount) { this.messageCount = messageCount; }
    public void setStartAt(LocalDateTime startAt) { this.startAt = startAt; }
    public void setEndAt(LocalDateTime endAt) { this.endAt = endAt; }
    public void setDurationSeconds(Integer durationSeconds) { this.durationSeconds = durationSeconds; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
