package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_pipeline_node")
@Data
public class PipelineNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "pipeline_id")
    private Long pipelineId;
    
    @Column(name = "node_name")
    private String name;
    
    @Column(name = "node_type")
    private String nodeType;
    
    @Column(name = "config", columnDefinition = "TEXT")
    private String config;
    
    @Column(name = "position_x")
    private Double positionX;

    @Column(name = "position_y")
    private Double positionY;

    @Column(name = "model_key")
    private String modelKey;

    @Column(name = "next_node_ids")
    private String nextNodeIds;
    
    @Column(name = "order_index")
    private Integer orderIndex;
    
    @Column(name = "deleted")
    private Integer deleted;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public PipelineNode() {
        this.deleted = 0;
    }
}
