package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_knowledge_graph")
public class KnowledgeGraph {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    private String schemaConfig;
    private Integer entityCount;
    private Integer relationCount;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getSchemaConfig() { return schemaConfig; }
    public Integer getEntityCount() { return entityCount; }
    public Integer getRelationCount() { return relationCount; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setSchemaConfig(String schemaConfig) { this.schemaConfig = schemaConfig; }
    public void setEntityCount(Integer entityCount) { this.entityCount = entityCount; }
    public void setRelationCount(Integer relationCount) { this.relationCount = relationCount; }
    public void setStatus(String status) { this.status = status; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
