package com.aimanage.service;

import com.aimanage.entity.WorkflowLoopNode;
import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.repository.WorkflowExecutionRepository;
import com.aimanage.repository.WorkflowNodeLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Executor for WorkflowLoopNode (LOOP iteration nodes).
 * Manages loop iterations with max iteration safety limit.
 */
@Service
public class WorkflowLoopExecutor {
    
    @Autowired
    private WorkflowExecutionRepository executionRepository;
    
    @Autowired
    private WorkflowNodeLogRepository nodeLogRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * Execute a loop node: iterate over items/collection.
     * 
     * @param iterationCallback called for each iteration with (iterationNumber, itemValue, context)
     * @return result map with loop summary
     */
    public Map<String, Object> executeLoopNode(
            Long executionId,
            WorkflowLoopNode loopNode,
            Map<String, Object> context,
            IterationCallback iterationCallback) throws Exception {
        
        WorkflowExecution execution = executionRepository.findById(executionId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));
        
        // Log node start
        WorkflowNodeLog log = new WorkflowNodeLog();
        log.setExecutionId(executionId);
        log.setNodeId(loopNode.getNodeId());
        log.setNodeName(loopNode.getNodeName());
        log.setStatus(WorkflowNodeLog.STATUS_RUNNING);
        log.setInputData(buildLoopInput(loopNode));
        log.setStartedAt(LocalDateTime.now());
        nodeLogRepository.save(log);
        
        Map<String, Object> result = new HashMap<>();
        result.put("nodeType", "LOOP");
        result.put("nodeId", loopNode.getNodeId().toString());
        result.put("nodeName", loopNode.getNodeName());
        
        List<Map<String, Object>> iterationResults = new ArrayList<>();
        
        try {
            loopNode.setLoopStatus("RUNNING");
            loopNode.setStartedAt(LocalDateTime.now());
            loopNode.setCurrentIteration(0);
            
            // Resolve loop expression to get collection
            List<?> items = resolveLoopItems(loopNode.getLoopExpression(), context);
            result.put("totalItems", items.size());
            result.put("maxIterations", loopNode.getMaxIterations());
            
            int iteration = 0;
            boolean broken = false;
            
            for (Object item : items) {
                if (iteration >= loopNode.getMaxIterations()) {
                    loopNode.setLoopStatus("MAX_ITERATIONS_REACHED");
                    result.put("breakReason", "max_iterations_reached");
                    result.put("iterationsCompleted", iteration);
                    broken = true;
                    break;
                }
                
                iteration++;
                loopNode.setCurrentIteration(iteration);
                
                // Build iteration context with loop variable
                Map<String, Object> iterationContext = new HashMap<>(context);
                String varName = loopNode.getLoopVariableName() != null ? 
                    loopNode.getLoopVariableName() : "item";
                iterationContext.put(varName, item);
                iterationContext.put("loop.index", iteration);
                iterationContext.put("loop.count", items.size());
                iterationContext.put("loop.first", iteration == 1);
                iterationContext.put("loop.last", iteration == items.size());
                
                // Execute iteration callback
                Map<String, Object> iterResult = new HashMap<>();
                iterResult.put("iteration", iteration);
                iterResult.put("item", item);
                
                try {
                    if (iterationCallback != null) {
                        Object callbackResult = iterationCallback.run(iteration, item, iterationContext);
                        iterResult.put("result", callbackResult);
                        iterResult.put("success", true);
                    } else {
                        iterResult.put("result", "no callback");
                        iterResult.put("success", true);
                    }
                } catch (Exception e) {
                    iterResult.put("error", e.getMessage());
                    iterResult.put("success", false);
                    loopNode.setLoopStatus("FAILED");
                    result.put("breakReason", "iteration_failed");
                    result.put("failedAtIteration", iteration);
                    result.put("errorMessage", e.getMessage());
                    broken = true;
                    break;
                }
                
                iterationResults.add(iterResult);
            }
            
            if (!broken) {
                loopNode.setLoopStatus("COMPLETED");
            }
            loopNode.setFinishedAt(LocalDateTime.now());
            loopNode.setLoopResult(objectMapper.writeValueAsString(iterationResults));
            
            result.put("iterationsCompleted", iteration);
            result.put("loopStatus", loopNode.getLoopStatus());
            result.put("iterationResults", iterationResults);
            result.put("processed", true);
            
            log.setStatus(WorkflowNodeLog.STATUS_SUCCESS);
            log.setOutputData(objectMapper.writeValueAsString(result));
            
        } catch (Exception e) {
            loopNode.setLoopStatus("FAILED");
            loopNode.setFinishedAt(LocalDateTime.now());
            
            result.put("processed", false);
            result.put("error", e.getMessage());
            result.put("loopStatus", "FAILED");
            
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
     * Resolve loop expression to a list of items.
     * Supports:
     *   - "{{contextVar}}" → resolve from context
     *   - "range(N)" → 0..N-1
     *   - "[1,2,3]" → literal JSON array
     *   - Plain text → single-item list
     */
    @SuppressWarnings("unchecked")
    private List<?> resolveLoopItems(String loopExpression, Map<String, Object> context) {
        if (loopExpression == null || loopExpression.trim().isEmpty()) {
            return Collections.singletonList(null);
        }
        
        String expr = loopExpression.trim();
        
        // Handle {{variable}} references
        if (expr.startsWith("{{") && expr.endsWith("}}")) {
            String varName = expr.substring(2, expr.length() - 2).trim();
            Object value = resolveFieldValue(varName, context);
            if (value instanceof List) {
                return (List<?>) value;
            } else if (value instanceof Object[]) {
                return Arrays.asList((Object[]) value);
            } else if (value instanceof Map) {
                return Collections.singletonList(value);
            } else {
                return Collections.singletonList(value);
            }
        }
        
        // Handle range(N)
        if (expr.startsWith("range(") && expr.endsWith(")")) {
            try {
                int n = Integer.parseInt(expr.substring(6, expr.length() - 1));
                List<Integer> range = new ArrayList<>();
                for (int i = 0; i < n; i++) range.add(i);
                return range;
            } catch (NumberFormatException e) {
                return Collections.singletonList(expr);
            }
        }
        
        // Handle JSON array literal
        if (expr.startsWith("[")) {
            try {
                return objectMapper.readValue(expr, List.class);
            } catch (Exception e) {
                // Fall through
            }
        }
        
        // Plain string → single item
        return Collections.singletonList(expr);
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
    
    private String buildLoopInput(WorkflowLoopNode node) {
        try {
            Map<String, Object> m = new HashMap<>();
            m.put("loopExpression", node.getLoopExpression());
            m.put("maxIterations", node.getMaxIterations());
            m.put("loopVariableName", node.getLoopVariableName());
            return objectMapper.writeValueAsString(m);
        } catch (Exception e) {
            return "{}";
        }
    }
    
    /**
     * Callback interface for loop iteration processing
     */
    @FunctionalInterface
    public interface IterationCallback {
        Object run(int iterationNumber, Object item, Map<String, Object> context) throws Exception;
    }
}
