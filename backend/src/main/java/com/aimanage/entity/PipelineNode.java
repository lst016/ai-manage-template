package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_pipeline_node")
public class PipelineNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "pipeline_id")
    private Long pipelineId;
    
    @Column(name = "node_type")
    private String nodeType;
    
    @Column(name = "node_name")
    private String nodeName;
    
    @Column(columnDefinition = "TEXT")
    private String config;
    
    @Column(name = "execution_order")
    private Integer executionOrder;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column
    private Integer deleted = 0;
    
    @Column(name = "order_index")
    private Integer orderIndex;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "model_key")
    private String modelKey;
    
    @Column(name = "position_x")
    private Integer positionX;
    
    @Column(name = "position_y")
    private Integer positionY;
    
    @Column(name = "next_node_ids")
    private String nextNodeIds;
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPipelineId() { return pipelineId; }
    public void setPipelineId(Long pipelineId) { this.pipelineId = pipelineId; }
    public String getNodeType() { return nodeType; }
    public void setNodeType(String nodeType) { this.nodeType = nodeType; }
    public String getNodeName() { return nodeName; }
    public void setNodeName(String nodeName) { this.nodeName = nodeName; }
    public String getConfig() { return config; }
    public void setConfig(String config) { this.config = config; }
    public Integer getExecutionOrder() { return executionOrder; }
    public void setExecutionOrder(Integer executionOrder) { this.executionOrder = executionOrder; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Integer getDeleted() { return deleted; }
    public void setDeleted(Integer deleted) { this.deleted = deleted; }
    public Integer getOrderIndex() { return orderIndex; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public String getModelKey() { return modelKey; }
    public void setModelKey(String modelKey) { this.modelKey = modelKey; }
    public Integer getPositionX() { return positionX; }
    public void setPositionX(Integer positionX) { this.positionX = positionX; }
    public Integer getPositionY() { return positionY; }
    public void setPositionY(Integer positionY) { this.positionY = positionY; }
    public String getNextNodeIds() { return nextNodeIds; }
    public void setNextNodeIds(String nextNodeIds) { this.nextNodeIds = nextNodeIds; }
    
    // Alias for compatibility
    public String getName() { return nodeName; }
    public void setName(String name) { this.nodeName = name; }
}
