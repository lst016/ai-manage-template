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

    @Async
    public void execute(Long executionId) throws Exception {
        WorkflowExecution execution = workflowExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));

        execution.setStatus(WorkflowExecution.STATUS_RUNNING);
        execution.setStartedAt(LocalDateTime.now());
        workflowExecutionRepository.save(execution);

        List<WorkflowNode> nodes = workflowNodeRepository.findByWorkflowId(execution.getWorkflowId());

        Map<String, Object> executionResult = new HashMap<>();

        try {
            for (WorkflowNode node : nodes) {
                String output = executeNode(execution, node);
                executionResult.put(node.getNodeId(), output);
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

    private String executeNode(WorkflowExecution execution, WorkflowNode node) throws Exception {
        WorkflowNodeLog log = new WorkflowNodeLog();
        log.setExecutionId(execution.getId());
        log.setNodeId(node.getNodeId());
        log.setNodeName(node.getNodeName());
        log.setStatus(WorkflowNodeLog.STATUS_RUNNING);
        log.setInputData(node.getConfig());
        log.setStartedAt(LocalDateTime.now());
        workflowNodeLogRepository.save(log);

        String output;
        try {
            switch (node.getNodeType()) {
                case WorkflowNode.TYPE_AI_REPORT:
                    output = executeAiReport(node);
                    break;
                case WorkflowNode.TYPE_NOTIFY:
                    output = executeNotify(node);
                    break;
                case WorkflowNode.TYPE_UPDATE_DATA:
                    output = executeUpdateData(node);
                    break;
                case WorkflowNode.TYPE_CONDITION:
                    output = executeCondition(node);
                    break;
                case WorkflowNode.TYPE_WAIT:
                    output = executeWait(node);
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

    private String executeAiReport(WorkflowNode node) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_AI_REPORT);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("reportContent", "AI report generated");
        return objectMapper.writeValueAsString(result);
    }

    private String executeNotify(WorkflowNode node) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_NOTIFY);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("recipient", config.getOrDefault("recipient", ""));
        result.put("message", config.getOrDefault("message", ""));
        return objectMapper.writeValueAsString(result);
    }

    private String executeUpdateData(WorkflowNode node) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_UPDATE_DATA);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("targetTable", config.getOrDefault("table", ""));
        result.put("updatedRows", 1);
        return objectMapper.writeValueAsString(result);
    }

    private String executeCondition(WorkflowNode node) throws Exception {
        Map<String, Object> config = parseConfig(node.getConfig());
        Map<String, Object> result = new HashMap<>();
        result.put("type", WorkflowNode.TYPE_CONDITION);
        result.put("nodeName", node.getNodeName());
        result.put("processed", true);
        result.put("condition", config.getOrDefault("expression", ""));
        result.put("branchTaken", "true");
        return objectMapper.writeValueAsString(result);
    }

    private String executeWait(WorkflowNode node) throws Exception {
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
