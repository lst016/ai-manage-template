package com.aimanage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sys_kg_property")
public class KgProperty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long entityId;
    private Long relationId;
    private String propertyKey;
    private String propertyValue;
    private String propertyType;
    
    public Long getId() { return id; }
    public Long getEntityId() { return entityId; }
    public Long getRelationId() { return relationId; }
    public String getPropertyKey() { return propertyKey; }
    public String getPropertyValue() { return propertyValue; }
    public String getPropertyType() { return propertyType; }
    
    public void setId(Long id) { this.id = id; }
    public void setEntityId(Long entityId) { this.entityId = entityId; }
    public void setRelationId(Long relationId) { this.relationId = relationId; }
    public void setPropertyKey(String propertyKey) { this.propertyKey = propertyKey; }
    public void setPropertyValue(String propertyValue) { this.propertyValue = propertyValue; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
}
