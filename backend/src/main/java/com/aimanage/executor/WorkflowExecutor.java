package com.aimanage.executor;

import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNode;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.repository.WorkflowExecutionRepository;
import com.aimanage.repository.WorkflowNodeLogRepository;
import com.aimanage.repository.WorkflowNodeRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class WorkflowExecutor {

    @Autowired
    private WorkflowExecutionRepository workflowExecutionRepository;

    @Autowired
    private WorkflowNodeRepository workflowNodeRepository;

    @Autowired
    private WorkflowNodeLogRepository workflowNodeLogRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Execute workflow with optional input parameters
     */
    @Async
    public void execute(Long executionId) throws Exception {
        execute(executionId, null);
    }

    @Async
    public void execute(Long executionId, Map<String, Object> inputParams) throws Exception {
        WorkflowExecution execution = workflowExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));

        execution.setStatus(WorkflowExecution.STATUS_RUNNING);
        execution.setStartedAt(LocalDateTime.now());
        workflowExecutionRepository.save(execution);

        List<WorkflowNode> nodes = workflowNodeRepository.findByWorkflowId(execution.getWorkflowId());

        Map<String, Object> executionResult = new HashMap<>();
        
        // Store input params in context for nodes to use
        Map<String, Object> context = new HashMap<>();
        if (inputParams != null) {
            context.putAll(inputParams);
        }
        // Also parse and merge stored input params
        if (execution.getInputParams() != null && !execution.getInputParams().isEmpty()) {
            try {
                Map<String, Object> storedParams = objectMapper.readValue(
                    execution.getInputParams(),
                    new TypeReference<Map<String, Object>>() {}
                );
                context.putAll(storedParams);
            } catch (Exception e) {
                // Ignore parsing errors
            }
        }

        try {
            for (WorkflowNode node : nodes) {
                String output = executeNode(execution, node, context);
                executionResult.put(node.getNodeId().toString(), output);
            }
            execution.setStatus(WorkflowExecution.STATUS_COMPLETED);
            execution.setExecutionData(objectMapper.writeValueAsString(executionResult));
        } catch (Exception e) {
            execution.setStatus(WorkflowExecution.STATUS_FAILED);
            execution.setExecutionData(objectMapper.writeValueAsString(Map.of("error", e.getMessage())));
        }

        execution.setFinishedAt(LocalDateTime.now());
        workflowExecutionRepository.save(execution);
    }

    /**
     * Retry a specific failed execution
     */
    public WorkflowExecution retryExecution(Long executionId) throws Exception {
        return retryExecution(executionId, null);
    }

    public WorkflowExecution retryExecution(Long executionId, Map<String, Object> newParams) throws Exception {
        WorkflowExecution existing = workflowExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));

        if (existing.getStatus().equals(WorkflowExecution.STATUS_RUNNING)) {
            throw new RuntimeException("Execution is still running, cannot retry");
        }

        // Check retry limit
        Integer maxRetries = existing.getMaxRetries();
        if (maxRetries == null) maxRetries = 3;
        Integer currentRetry = existing.getRetryCount();
        if (currentRetry == null) currentRetry = 0;

        if (currentRetry >= maxRetries) {
            throw new RuntimeException("Max retry count reached: " + maxRetries);
        }

        // Create new execution as retry
        WorkflowExecution retry = new WorkflowExecution();
        retry.setWorkflowId(existing.getWorkflowId());
        retry.setStatus(WorkflowExecution.STATUS_PENDING);
        retry.setTriggerType(WorkflowExecution.TRIGGER_MANUAL);
        retry.setTriggeredBy(existing.getTriggeredBy());
        retry.setCreatedAt(LocalDateTime.now());
        retry.setParentExecutionId(executionId);
        retry.setRetryCount(currentRetry + 1);
        retry.setMaxRetries(maxRetries);

        // Use new params if provided, otherwise keep original
        if (newParams != null && !newParams.isEmpty()) {
            retry.setInputParams(objectMapper.writeValueAsString(newParams));
        } else {
            retry.setInputParams(existing.getInputParams());
        }

        retry = workflowExecutionRepository.save(retry);

        // Execute the retry asynchronously
        try {
            execute(retry.getId(), newParams);
        } catch (Exception e) {
            // Handle async execution error
        }

        return retry;
    }

    private String executeNode(WorkflowExecution execution, WorkflowNode node, Map<String, Object> context) throws Exception {
        WorkflowNodeLog log = new WorkflowNodeLog();
        log.setExecutionId(execution.getId());
        log.setNodeId(node.getNodeId());
        log.setNodeName(node.getNodeName());
        log.setStatus(WorkflowNodeLog.STATUS_RUNNING);
        
        // Merge node config with context for input data
        Map<String, Object> mergedConfig = new HashMap<>(context);
        if (node.getConfig() != null && !node.getConfig().isEmpty()) {
            try {
                Map<String, Object> nodeConfig = objectMapper.readValue(
                    node.getConfig(),
                    new TypeReference<Map<String, Object>>() {}
                );
                mergedConfig.putAll(nodeConfig);
            } catch (Exception e) {
                // Use original config
            }
        }
        log.setInputData(node.getConfig());
        log.setStartedAt(LocalDateTime.now());
        workflowNodeLogRepository.save(log);

        String output;
        try {
            switch (node.getNodeType()) {
                case WorkflowNode.TYPE_AI_REPORT:
                    output = executeAiReport(node, mergedConfig);
                    break;
                case WorkflowNode.TYPE_NOTIFY:
                    output = executeNotify(node, mergedConfig);
                    break;
                case WorkflowNode.TYPE_UPDATE_DATA:
                    output = executeUpdateData(node, mergedConfig);
                    break;
                case WorkflowNode.TYPE_CONDITION:
                    output = executeCondition(node, mergedConfig);
                    break;
                case WorkflowNode.TYPE_WAIT:
                    output = executeWait(node, mergedConfig);
                    break;
                default:
                    output = objectMapper.writeValueAsString(Map.of("message", "Unknown node type: " + node.getNodeType()));
            }
            log.setStatus(WorkflowNodeLog.STATUS_SUCCESS);
            log.setOutputData(output);
        } catch (Exception e) {
            log.setStatus(WorkflowNodeLog.STATUS_FAILED);
            log.setErrorMessage(e.getMessage());
            log.setOutputData(objectMapper.writeValueAsString(Map.of("error", e.getMessage())));
            throw e;
        } finally {
            log.setFinishedAt(LocalDateTime.now());
            workflowNodeLogRepository.save(log);
        }

        return output;
    }

    private String executeAiReport(WorkflowNode node, Map<String, Object> context) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_AI_REPORT);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        
        // Use context parameters if available
        String prompt = (String) config.getOrDefault("prompt", "Generate report");
        if (context.containsKey("query")) {
            prompt = context.get("query").toString();
        }
        result.put("reportContent", "AI report generated: " + prompt);
        return objectMapper.writeValueAsString(result);
    }

    private String executeNotify(WorkflowNode node, Map<String, Object> context) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_NOTIFY);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("recipient", config.getOrDefault("recipient", ""));
        
        // Use context parameters if available
        String message = (String) config.getOrDefault("message", "");
        if (context.containsKey("message")) {
            message = context.get("message").toString();
        }
        result.put("message", message);
        return objectMapper.writeValueAsString(result);
    }

    private String executeUpdateData(WorkflowNode node, Map<String, Object> context) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_UPDATE_DATA);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("targetTable", config.getOrDefault("table", ""));
        result.put("updatedRows", 1);
        return objectMapper.writeValueAsString(result);
    }

    private String executeCondition(WorkflowNode node, Map<String, Object> context) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_CONDITION);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("condition", config.getOrDefault("expression", ""));
        result.put("branchTaken", "true");
        return objectMapper.writeValueAsString(result);
    }

    private String executeWait(WorkflowNode node, Map<String, Object> context) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_WAIT);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("durationSeconds", config.getOrDefault("seconds", 0));
        return objectMapper.writeValueAsString(result);
    }

    private Map<String, Object> parseConfig(String configJson) {
        if (configJson == null || configJson.isEmpty()) {
            return new HashMap<>();
        }
        try {
            return objectMapper.readValue(configJson, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            return new HashMap<>();
        }
    }
}
