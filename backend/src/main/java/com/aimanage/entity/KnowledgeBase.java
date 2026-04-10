package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_knowledge_base")
public class KnowledgeBase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    private String embeddingModel;
    private Integer vectorDimension;
    private Integer documentCount;
    private Integer totalTokens;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getEmbeddingModel() { return embeddingModel; }
    public Integer getVectorDimension() { return vectorDimension; }
    public Integer getDocumentCount() { return documentCount; }
    public Integer getTotalTokens() { return totalTokens; }
    public Boolean getIsActive() { return isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setEmbeddingModel(String embeddingModel) { this.embeddingModel = embeddingModel; }
    public void setVectorDimension(Integer vectorDimension) { this.vectorDimension = vectorDimension; }
    public void setDocumentCount(Integer documentCount) { this.documentCount = documentCount; }
    public void setTotalTokens(Integer totalTokens) { this.totalTokens = totalTokens; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
