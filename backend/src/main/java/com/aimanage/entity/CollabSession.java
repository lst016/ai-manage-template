package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_collab_session_v2")
public class CollabSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "session_key", unique = true, nullable = false)
    private String sessionKey;
    @Column(name = "session_type", nullable = false)
    private String sessionType;
    private Long resourceId;
    private String resourceType;
    private String status;
    private String lockOwner;
    private LocalDateTime lockExpiresAt;
    private Integer version;
    
    @Column(columnDefinition = "JSON")
    private String activeUsers;
    
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getSessionKey() { return sessionKey; }
    public String getSessionType() { return sessionType; }
    public Long getResourceId() { return resourceId; }
    public String getResourceType() { return resourceType; }
    public String getStatus() { return status; }
    public String getLockOwner() { return lockOwner; }
    public LocalDateTime getLockExpiresAt() { return lockExpiresAt; }
    public Integer getVersion() { return version; }
    public String getActiveUsers() { return activeUsers; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setSessionKey(String sessionKey) { this.sessionKey = sessionKey; }
    public void setSessionType(String sessionType) { this.sessionType = sessionType; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public void setStatus(String status) { this.status = status; }
    public void setLockOwner(String lockOwner) { this.lockOwner = lockOwner; }
    public void setLockExpiresAt(LocalDateTime lockExpiresAt) { this.lockExpiresAt = lockExpiresAt; }
    public void setVersion(Integer version) { this.version = version; }
    public void setActiveUsers(String activeUsers) { this.activeUsers = activeUsers; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
