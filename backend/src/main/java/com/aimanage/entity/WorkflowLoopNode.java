package com.aimanage.entity;

import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * LOOP iteration node for workflow.
 * Extends WorkflowNode with loop control fields.
 */
@Entity
@Table(name = "sys_workflow_loop_node")
@Data
@EqualsAndHashCode(exclude = {"workflowId", "nodeId", "nodeType", "nodeName", "config", "positionX", "positionY", "nextNodeIds", "createdAt", "loopExpression", "maxIterations", "currentIteration", "loopVariableName", "loopStatus", "loopResult", "startedAt", "finishedAt"})
public class WorkflowLoopNode extends WorkflowNode {
    
    @Column(name = "loop_expression", columnDefinition = "TEXT")
    private String loopExpression; // e.g., "items", "{{count}}", "range(10)"
    
    @Column(name = "max_iterations")
    private Integer maxIterations; // Max loop count (safety limit)
    
    @Column(name = "current_iteration")
    private Integer currentIteration; // Current iteration number
    
    @Column(name = "loop_variable_name")
    private String loopVariableName; // Variable name for current item, e.g., "item"
    
    @Column(name = "loop_status")
    private String loopStatus; // RUNNING, COMPLETED, MAX_ITERATIONS_REACHED, FAILED
    
    @Column(name = "loop_result", columnDefinition = "TEXT")
    private String loopResult; // JSON array of iteration results
    
    @Column(name = "started_at")
    private LocalDateTime startedAt;
    
    @Column(name = "finished_at")
    private LocalDateTime finishedAt;
    
    public WorkflowLoopNode() {
        super();
        this.setNodeType("LOOP");
        this.maxIterations = 1000;
        this.currentIteration = 0;
        this.loopStatus = "PENDING";
    }
    
    public WorkflowLoopNode(Long workflowId, String nodeId, String loopExpression, Integer maxIterations) {
        this();
        this.setWorkflowId(workflowId);
        this.setNodeId(nodeId);
        this.loopExpression = loopExpression;
        if (maxIterations != null) {
            this.maxIterations = maxIterations;
        }
    }
    
    /**
     * Check if loop has more iterations remaining
     */
    public boolean hasNext() {
        return currentIteration < maxIterations;
    }
    
    /**
     * Advance to next iteration
     */
    public void nextIteration() {
        this.currentIteration++;
        this.startedAt = LocalDateTime.now();
    }
    
    /**
     * Mark loop as completed
     */
    public void complete() {
        this.loopStatus = "COMPLETED";
        this.finishedAt = LocalDateTime.now();
    }
    
    /**
     * Mark loop as failed
     */
    public void fail(String reason) {
        this.loopStatus = "FAILED";
        this.finishedAt = LocalDateTime.now();
    }
}
