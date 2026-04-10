package com.aimanage.service;

import com.aimanage.entity.WorkflowConditionNode;
import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.repository.WorkflowExecutionRepository;
import com.aimanage.repository.WorkflowNodeLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Executor for WorkflowConditionNode (IF-branch nodes).
 * Evaluates condition expressions and routes execution to true/false branches.
 */
@Service
public class WorkflowConditionExecutor {
    
    @Autowired
    private WorkflowExecutionRepository executionRepository;
    
    @Autowired
    private WorkflowNodeLogRepository nodeLogRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * Execute a condition node: evaluate expression and return branch result.
     * 
     * @return result map with:
     *   - evaluatedResult: boolean (true/false branch taken)
     *   - branchTaken: "true" or "false"  
     *   - targetNodeId: the next node ID to execute
     *   - expression: the condition expression
     */
    public Map<String, Object> executeConditionNode(
            Long executionId,
            WorkflowConditionNode conditionNode,
            Map<String, Object> context) throws Exception {
        
        WorkflowExecution execution = executionRepository.findById(executionId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));
        
        // Log node start
        WorkflowNodeLog log = new WorkflowNodeLog();
        log.setExecutionId(executionId);
        log.setNodeId(conditionNode.getNodeId());
        log.setNodeName(conditionNode.getNodeName());
        log.setStatus(WorkflowNodeLog.STATUS_RUNNING);
        log.setInputData(conditionNode.getConditionExpression());
        log.setStartedAt(LocalDateTime.now());
        nodeLogRepository.save(log);
        
        Map<String, Object> result = new HashMap<>();
        result.put("nodeType", "CONDITION");
        result.put("nodeId", conditionNode.getNodeId().toString());
        result.put("nodeName", conditionNode.getNodeName());
        
        try {
            // Resolve expression variables from context
            String resolvedExpression = resolveExpression(conditionNode.getConditionExpression(), context);
            
            // Get the field path from expression (left side of operator)
            String fieldPath = extractFieldPath(resolvedExpression);
            Object fieldValue = resolveFieldValue(fieldPath, context);
            
            // Evaluate the condition
            boolean evalResult = conditionNode.evaluate(resolvedExpression, fieldValue);
            
            // Update node with evaluation result
            conditionNode.setEvaluatedResult(evalResult);
            conditionNode.setEvaluatedAt(LocalDateTime.now());
            
            result.put("evaluatedResult", evalResult);
            result.put("expression", resolvedExpression);
            result.put("fieldPath", fieldPath);
            result.put("fieldValue", fieldValue);
            
            // Determine which branch to take
            Long targetNodeId;
            String branchTaken;
            if (evalResult) {
                targetNodeId = conditionNode.getTrueBranchNodeId();
                branchTaken = "true";
            } else {
                targetNodeId = conditionNode.getFalseBranchNodeId();
                branchTaken = "false";
            }
            
            result.put("branchTaken", branchTaken);
            result.put("targetNodeId", targetNodeId);
            result.put("processed", true);
            
            // Log success
            log.setStatus(WorkflowNodeLog.STATUS_SUCCESS);
            log.setOutputData(objectMapper.writeValueAsString(result));
            
        } catch (Exception e) {
            result.put("processed", false);
            result.put("error", e.getMessage());
            result.put("branchTaken", "error");
            result.put("targetNodeId", null);
            
            log.setStatus(WorkflowNodeLog.STATUS_FAILED);
            log.setErrorMessage(e.getMessage());
            log.setOutputData(objectMapper.writeValueAsString(result));
        } finally {
            log.setFinishedAt(LocalDateTime.now());
            nodeLogRepository.save(log);
        }
        
        return result;
    }
    
    /**
     * Validate a condition expression without executing
     */
    public Map<String, Object> validateExpression(String expression, Map<String, Object> context) {
        Map<String, Object> result = new HashMap<>();
        result.put("expression", expression);
        
        if (expression == null || expression.trim().isEmpty()) {
            result.put("valid", true);
            result.put("note", "Empty expression defaults to TRUE");
            return result;
        }
        
        String resolved = resolveExpression(expression, context);
        String fieldPath = extractFieldPath(resolved);
        Object fieldValue = resolveFieldValue(fieldPath, context);
        
        result.put("valid", true);
        result.put("resolvedExpression", resolved);
        result.put("fieldPath", fieldPath);
        result.put("fieldValue", fieldValue);
        
        // Check operators
        String[] operators = {">=", "<=", "!=", "==", ">", "<", "contains"};
        boolean hasOperator = false;
        for (String op : operators) {
            if (resolved.contains(op)) {
                result.put("operator", op);
                hasOperator = true;
                break;
            }
        }
        if (!hasOperator) {
            result.put("warning", "No comparison operator found; expression will be evaluated as boolean");
        }
        
        return result;
    }
    
    /**
     * Resolve {{variable}} placeholders in expression using context
     */
    private String resolveExpression(String expression, Map<String, Object> context) {
        if (expression == null) return "";
        String resolved = expression;
        // Find all {{...}} placeholders
        int start;
        while ((start = resolved.indexOf("{{")) != -1) {
            int end = resolved.indexOf("}}", start);
            if (end == -1) break;
            String placeholder = resolved.substring(start + 2, end);
            Object value = resolveFieldValue(placeholder.trim(), context);
            resolved = resolved.substring(0, start) + 
                       (value != null ? value.toString() : "") + 
                       resolved.substring(end + 2);
        }
        return resolved;
    }
    
    /**
     * Extract field path (left side of comparison operator)
     */
    private String extractFieldPath(String expression) {
        String[] operators = {">=", "<=", "!=", "==", ">", "<", "contains"};
        int minIndex = expression.length();
        for (String op : operators) {
            int idx = expression.indexOf(op);
            if (idx != -1 && idx < minIndex) {
                minIndex = idx;
            }
        }
        if (minIndex == expression.length()) {
            return expression.trim(); // No operator found, whole thing is field
        }
        return expression.substring(0, minIndex).trim();
    }
    
    /**
     * Resolve a field path from context (supports dot notation)
     */
    private Object resolveFieldValue(String fieldPath, Map<String, Object> context) {
        if (fieldPath == null || fieldPath.isEmpty()) {
            return null;
        }
        String[] parts = fieldPath.split("\\.");
        Object current = context;
        for (String part : parts) {
            if (current instanceof Map) {
                current = ((Map<?, ?>) current).get(part);
            } else {
                return null;
            }
            if (current == null) return null;
        }
        return current;
    }
}
