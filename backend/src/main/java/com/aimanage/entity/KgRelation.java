package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "sys_kg_relation")
public class KgRelation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long graphId;
    private Long sourceEntityId;
    private Long targetEntityId;
    private String relationType;
    private String properties;
    private BigDecimal weight;
    
    public Long getId() { return id; }
    public Long getGraphId() { return graphId; }
    public Long getSourceEntityId() { return sourceEntityId; }
    public Long getTargetEntityId() { return targetEntityId; }
    public String getRelationType() { return relationType; }
    public String getProperties() { return properties; }
    public BigDecimal getWeight() { return weight; }
    
    public void setId(Long id) { this.id = id; }
    public void setGraphId(Long graphId) { this.graphId = graphId; }
    public void setSourceEntityId(Long sourceEntityId) { this.sourceEntityId = sourceEntityId; }
    public void setTargetEntityId(Long targetEntityId) { this.targetEntityId = targetEntityId; }
    public void setRelationType(String relationType) { this.relationType = relationType; }
    public void setProperties(String properties) { this.properties = properties; }
    public void setWeight(BigDecimal weight) { this.weight = weight; }
}
