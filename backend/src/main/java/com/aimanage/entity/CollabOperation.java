package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_collab_operation")
public class CollabOperation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long sessionId;
    @Column(name = "operation_type", nullable = false)
    private String operationType;
    @Column(name = "document_version", nullable = false)
    private Integer documentVersion;
    @Column(name = "user_id", nullable = false)
    private String userId;
    private String userName;
    private String path;
    
    @Column(columnDefinition = "JSON")
    private String operationData;
    
    private Long revisionId;
    private Integer baseVersion;
    private Boolean isCommitted;
    private String clientId;
    private Long timestampMs;
    private Long creatorId;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getSessionId() { return sessionId; }
    public String getOperationType() { return operationType; }
    public Integer getDocumentVersion() { return documentVersion; }
    public String getUserId() { return userId; }
    public String getUserName() { return userName; }
    public String getPath() { return path; }
    public String getOperationData() { return operationData; }
    public Long getRevisionId() { return revisionId; }
    public Integer getBaseVersion() { return baseVersion; }
    public Boolean getIsCommitted() { return isCommitted; }
    public String getClientId() { return clientId; }
    public Long getTimestampMs() { return timestampMs; }
    public Long getCreatorId() { return creatorId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
    public void setOperationType(String operationType) { this.operationType = operationType; }
    public void setDocumentVersion(Integer documentVersion) { this.documentVersion = documentVersion; }
    public void setUserId(String userId) { this.userId = userId; }
    public void setUserName(String userName) { this.userName = userName; }
    public void setPath(String path) { this.path = path; }
    public void setOperationData(String operationData) { this.operationData = operationData; }
    public void setRevisionId(Long revisionId) { this.revisionId = revisionId; }
    public void setBaseVersion(Integer baseVersion) { this.baseVersion = baseVersion; }
    public void setIsCommitted(Boolean isCommitted) { this.isCommitted = isCommitted; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public void setTimestampMs(Long timestampMs) { this.timestampMs = timestampMs; }
    public void setCreatorId(Long creatorId) { this.creatorId = creatorId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
