package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "sys_workflow_node")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "workflow_id", nullable = false)
    private Long workflowId;
    
    @Column(name = "node_id", nullable = false, length = 50)
    private String nodeId;
    
    @Column(name = "node_type", nullable = false, length = 30)
    private String nodeType;
    
    @Column(name = "node_name", length = 100)
    private String nodeName;
    
    @Column(columnDefinition = "TEXT")
    private String config;
    
    @Column(name = "position_x")
    private Integer positionX;
    
    @Column(name = "position_y")
    private Integer positionY;
    
    @Column(name = "next_node_ids", length = 255)
    private String nextNodeIds;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public static final String TYPE_AI_REPORT = "ai_report";
    public static final String TYPE_NOTIFY = "notify";
    public static final String TYPE_UPDATE_DATA = "update_data";
    public static final String TYPE_CONDITION = "condition";
    public static final String TYPE_WAIT = "wait";
}
