package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "sys_workflow_execution")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowExecution {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "workflow_id", nullable = false)
    private Long workflowId;
    
    @Column(length = 20)
    private String status;
    
    @Column(name = "trigger_type", length = 20)
    private String triggerType;
    
    @Column(name = "started_at")
    private LocalDateTime startedAt;
    
    @Column(name = "finished_at")
    private LocalDateTime finishedAt;
    
    @Column(name = "triggered_by")
    private Long triggeredBy;
    
    @Column(name = "execution_data", columnDefinition = "TEXT")
    private String executionData;
    
    @Column(name = "input_params", columnDefinition = "TEXT")
    private String inputParams;
    
    @Column(name = "retry_count")
    private Integer retryCount;
    
    @Column(name = "max_retries")
    private Integer maxRetries;
    
    @Column(name = "parent_execution_id")
    private Long parentExecutionId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_RUNNING = "RUNNING";
    public static final String STATUS_COMPLETED = "COMPLETED";
    public static final String STATUS_FAILED = "FAILED";
    public static final String STATUS_CANCELLED = "CANCELLED";
    
    public static final String TRIGGER_MANUAL = "MANUAL";
    public static final String TRIGGER_SCHEDULE = "SCHEDULE";
    public static final String TRIGGER_EVENT = "EVENT";
    public static final String TRIGGER_WEBHOOK = "WEBHOOK";
}
