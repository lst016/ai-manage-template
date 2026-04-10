package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_kg_entity")
public class KgEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long graphId;
    private String entityType;
    private String name;
    private String properties;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getGraphId() { return graphId; }
    public String getEntityType() { return entityType; }
    public String getName() { return name; }
    public String getProperties() { return properties; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setGraphId(Long graphId) { this.graphId = graphId; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public void setName(String name) { this.name = name; }
    public void setProperties(String properties) { this.properties = properties; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
