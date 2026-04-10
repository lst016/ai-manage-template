package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_knowledge_document")
public class KnowledgeDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long knowledgeBaseId;
    private String title;
    private String content;
    private String contentHash;
    private String vectorIds;
    private String metadata;
    private String status;
    private Integer tokenCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getKnowledgeBaseId() { return knowledgeBaseId; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public String getContentHash() { return contentHash; }
    public String getVectorIds() { return vectorIds; }
    public String getMetadata() { return metadata; }
    public String getStatus() { return status; }
    public Integer getTokenCount() { return tokenCount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setKnowledgeBaseId(Long knowledgeBaseId) { this.knowledgeBaseId = knowledgeBaseId; }
    public void setTitle(String title) { this.title = title; }
    public void setContent(String content) { this.content = content; }
    public void setContentHash(String contentHash) { this.contentHash = contentHash; }
    public void setVectorIds(String vectorIds) { this.vectorIds = vectorIds; }
    public void setMetadata(String metadata) { this.metadata = metadata; }
    public void setStatus(String status) { this.status = status; }
    public void setTokenCount(Integer tokenCount) { this.tokenCount = tokenCount; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
