package com.aimanage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sys_pipeline_node")
public class PipelineNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long pipelineId;
    private String nodeType;
    private String modelKey;
    private Integer positionX;
    private Integer positionY;
    private String config;
    private String nextNodeIds;
    
    public Long getId() { return id; }
    public Long getPipelineId() { return pipelineId; }
    public String getNodeType() { return nodeType; }
    public String getModelKey() { return modelKey; }
    public Integer getPositionX() { return positionX; }
    public Integer getPositionY() { return positionY; }
    public String getConfig() { return config; }
    public String getNextNodeIds() { return nextNodeIds; }
    
    public void setId(Long id) { this.id = id; }
    public void setPipelineId(Long pipelineId) { this.pipelineId = pipelineId; }
    public void setNodeType(String nodeType) { this.nodeType = nodeType; }
    public void setModelKey(String modelKey) { this.modelKey = modelKey; }
    public void setPositionX(Integer positionX) { this.positionX = positionX; }
    public void setPositionY(Integer positionY) { this.positionY = positionY; }
    public void setConfig(String config) { this.config = config; }
    public void setNextNodeIds(String nextNodeIds) { this.nextNodeIds = nextNodeIds; }
}
