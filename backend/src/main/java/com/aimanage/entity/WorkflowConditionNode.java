package com.aimanage.entity;

import lombok.Data;
import lombok.EqualsAndHashCode;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * IF-condition branch node for workflow.
 * Extends WorkflowNode with condition expression and branch routing.
 */
@Entity
@Table(name = "sys_workflow_condition_node")
@Data
@EqualsAndHashCode(callSuper = true)
public class WorkflowConditionNode extends WorkflowNode {
    
    @Column(name = "condition_expression", columnDefinition = "TEXT")
    private String conditionExpression; // e.g., "{{field}} > 100"
    
    @Column(name = "true_branch_node_id")
    private Long trueBranchNodeId; // Node ID for TRUE branch
    
    @Column(name = "false_branch_node_id")
    private Long falseBranchNodeId; // Node ID for FALSE branch
    
    @Column(name = "condition_type")
    private String conditionType; // IF, SWITCH, FILTER
    
    @Column(name = "evaluated_result")
    private Boolean evaluatedResult; // Last evaluation result (true/false)
    
    @Column(name = "evaluated_at")
    private LocalDateTime evaluatedAt;
    
    public WorkflowConditionNode() {
        super();
        this.setNodeType("CONDITION");
        this.conditionType = "IF";
    }
    
    public WorkflowConditionNode(Long workflowId, String nodeId, String conditionExpression) {
        this();
        this.setWorkflowId(workflowId);
        this.setNodeId(nodeId);
        this.conditionExpression = conditionExpression;
    }
    
    public boolean evaluate(String expression, Object contextValue) {
        if (expression == null || expression.isEmpty()) {
            return true;
        }
        // Simple expression evaluation: supports ==, !=, >, <, >=, <=, contains
        try {
            expression = expression.trim();
            if (expression.contains(">=")) {
                String[] parts = expression.split(">=");
                return compare(parts[0].trim(), parts[1].trim(), contextValue) >= 0;
            } else if (expression.contains("<=")) {
                String[] parts = expression.split("<=");
                return compare(parts[0].trim(), parts[1].trim(), contextValue) <= 0;
            } else if (expression.contains("!=")) {
                String[] parts = expression.split("!=");
                return !equals(parts[0].trim(), parts[1].trim(), contextValue);
            } else if (expression.contains("==")) {
                String[] parts = expression.split("==");
                return equals(parts[0].trim(), parts[1].trim(), contextValue);
            } else if (expression.contains(">")) {
                String[] parts = expression.split(">");
                return compare(parts[0].trim(), parts[1].trim(), contextValue) > 0;
            } else if (expression.contains("<")) {
                String[] parts = expression.split("<");
                return compare(parts[0].trim(), parts[1].trim(), contextValue) < 0;
            } else if (expression.contains("contains")) {
                String[] parts = expression.split("contains");
                return contextValue != null && contextValue.toString().contains(parts[1].trim());
            }
            // Default: treat as boolean
            return Boolean.parseBoolean(expression);
        } catch (Exception e) {
            return false;
        }
    }
    
    private int compare(String field, String value, Object contextValue) {
        try {
            double numCtx = toDouble(contextValue);
            double numVal = toDouble(value);
            return Double.compare(numCtx, numVal);
        } catch (NumberFormatException e) {
            return String.valueOf(contextValue).compareTo(value);
        }
    }
    
    private boolean equals(String field, String value, Object contextValue) {
        if (contextValue == null) return "null".equalsIgnoreCase(value) || "".equals(value);
        return contextValue.toString().equals(value);
    }
    
    private double toDouble(Object val) {
        if (val == null) return 0;
        return Double.parseDouble(val.toString());
    }
}
