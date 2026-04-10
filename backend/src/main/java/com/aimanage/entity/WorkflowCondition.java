package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_workflow_condition")
@Data
public class WorkflowCondition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "workflow_id")
    private Long workflowId;
    
    @Column(name = "node_id")
    private Long nodeId;
    
    @Column(name = "condition_name")
    private String conditionName;
    
    @Column(name = "condition_expression", columnDefinition = "TEXT")
    private String conditionExpression; // JSON 表达式
    
    @Column(name = "condition_type")
    private String conditionType; // BRANCH, FILTER, GATE
    
    @Column(name = "priority")
    private Integer priority;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public WorkflowCondition() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
}
