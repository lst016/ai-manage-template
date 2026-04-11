package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "sys_pipeline_node")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PipelineNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "pipeline_id", nullable = false)
    private Long pipelineId;
    
    @Column(name = "node_name", length = 100)
    private String name;
    
    @Column(name = "node_type", nullable = false, length = 30)
    private String nodeType;
    
    @Column(columnDefinition = "TEXT")
    private String config;
    
    @Column(name = "position_x")
    private Double positionX;
    
    @Column(name = "position_y")
    private Double positionY;
    
    @Column(name = "order_index")
    private Integer orderIndex;
    
    @Column(name = "model_key", length = 100)
    private String modelKey;
    
    @Column(name = "next_node_ids", length = 255)
    private String nextNodeIds;
    
    @Column(name = "deleted")
    private Integer deleted;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
