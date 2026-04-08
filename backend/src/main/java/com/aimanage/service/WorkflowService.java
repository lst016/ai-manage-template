package com.aimanage.service;

import com.aimanage.entity.Workflow;
import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.executor.WorkflowExecutor;
import com.aimanage.repository.WorkflowExecutionRepository;
import com.aimanage.repository.WorkflowNodeLogRepository;
import com.aimanage.repository.WorkflowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class WorkflowService {
    
    @Autowired
    private WorkflowRepository workflowRepository;
    
    @Autowired
    private WorkflowExecutionRepository executionRepository;
    
    @Autowired
    private WorkflowNodeLogRepository nodeLogRepository;
    
    @Autowired
    private WorkflowExecutor workflowExecutor;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public Page<Workflow> listWorkflows(Pageable pageable) {
        return workflowRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public Optional<Workflow> getWorkflow(Long id) {
        return workflowRepository.findById(id);
    }
    
    @Transactional
    public Workflow createWorkflow(Workflow workflow) {
        workflow.setCreatedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        if (workflow.getStatus() == null) {
            workflow.setStatus(Workflow.STATUS_DRAFT);
        }
        if (workflow.getTriggerType() == null) {
            workflow.setTriggerType(Workflow.TRIGGER_MANUAL);
        }
        return workflowRepository.save(workflow);
    }
    
    @Transactional
    public Workflow updateWorkflow(Long id, Workflow workflow) {
        Workflow existing = workflowRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
        
        if (workflow.getName() != null) {
            existing.setName(workflow.getName());
        }
        if (workflow.getDescription() != null) {
            existing.setDescription(workflow.getDescription());
        }
        if (workflow.getDefinition() != null) {
            existing.setDefinition(workflow.getDefinition());
        }
        if (workflow.getStatus() != null) {
            existing.setStatus(workflow.getStatus());
        }
        if (workflow.getTriggerType() != null) {
            existing.setTriggerType(workflow.getTriggerType());
        }
        existing.setUpdatedAt(LocalDateTime.now());
        
        return workflowRepository.save(existing);
    }
    
    @Transactional
    public void deleteWorkflow(Long id) {
        if (!workflowRepository.existsById(id)) {
            throw new RuntimeException("Workflow not found: " + id);
        }
        workflowRepository.deleteById(id);
    }
    
    @Transactional
    public WorkflowExecution executeWorkflow(Long workflowId, Long triggeredBy, Map<String, Object> params) {
        Workflow workflow = workflowRepository.findById(workflowId)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + workflowId));
        
        // Create execution record
        WorkflowExecution execution = new WorkflowExecution();
        execution.setWorkflowId(workflowId);
        execution.setStatus(WorkflowExecution.STATUS_PENDING);
        execution.setTriggerType(WorkflowExecution.TRIGGER_MANUAL);
        execution.setTriggeredBy(triggeredBy);
        execution.setCreatedAt(LocalDateTime.now());
        execution.setRetryCount(0);
        execution.setMaxRetries(3);
        
        // Store input params if provided
        if (params != null && !params.isEmpty()) {
            try {
                execution.setInputParams(new ObjectMapper().writeValueAsString(params));
            } catch (Exception e) {
                // Log and continue - don't fail execution for param serialization error
            }
        }
        
        execution = executionRepository.save(execution);
        
        // Execute asynchronously via the executor
        try {
            workflowExecutor.execute(execution.getId(), params);
        } catch (Exception e) {
            // Execution will be marked as failed by the executor
            // Just log here for now
        }
        
        return execution;
    }
    
    public Page<WorkflowExecution> getExecutions(Long workflowId, Pageable pageable) {
        return executionRepository.findByWorkflowIdOrderByCreatedAtDesc(workflowId, pageable);
    }
    
    public Optional<WorkflowExecution> getExecutionDetail(Long execId) {
        return executionRepository.findById(execId);
    }
    
    public List<WorkflowNodeLog> getNodeLogs(Long execId) {
        return nodeLogRepository.findByExecutionIdOrderByStartedAtAsc(execId);
    }
    
    /**
     * Get execution timeline with detailed node information
     */
    public Map<String, Object> getExecutionTimeline(Long execId) {
        WorkflowExecution execution = executionRepository.findById(execId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + execId));
        
        List<WorkflowNodeLog> nodeLogs = nodeLogRepository.findByExecutionIdOrderByStartedAtAsc(execId);
        
        Map<String, Object> timeline = new HashMap<>();
        timeline.put("executionId", execution.getId());
        timeline.put("workflowId", execution.getWorkflowId());
        timeline.put("status", execution.getStatus());
        timeline.put("startTime", execution.getStartedAt());
        timeline.put("endTime", execution.getFinishedAt());
        timeline.put("triggerType", execution.getTriggerType());
        timeline.put("triggeredBy", execution.getTriggeredBy());
        timeline.put("retryCount", execution.getRetryCount());
        timeline.put("parentExecutionId", execution.getParentExecutionId());
        
        // Parse input params
        if (execution.getInputParams() != null && !execution.getInputParams().isEmpty()) {
            try {
                Map<String, Object> inputParams = objectMapper.readValue(
                    execution.getInputParams(), 
                    new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}
                );
                timeline.put("inputParams", inputParams);
            } catch (Exception e) {
                timeline.put("inputParams", execution.getInputParams());
            }
        }
        
        // Build nodes list
        List<Map<String, Object>> nodes = new java.util.ArrayList<>();
        for (WorkflowNodeLog log : nodeLogs) {
            Map<String, Object> nodeInfo = new HashMap<>();
            nodeInfo.put("nodeId", log.getNodeId());
            nodeInfo.put("nodeName", log.getNodeName());
            nodeInfo.put("status", log.getStatus());
            nodeInfo.put("startTime", log.getStartedAt());
            nodeInfo.put("endTime", log.getFinishedAt());
            
            // Parse input
            if (log.getInputData() != null && !log.getInputData().isEmpty()) {
                try {
                    Map<String, Object> inputData = objectMapper.readValue(
                        log.getInputData(),
                        new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}
                    );
                    nodeInfo.put("input", inputData);
                } catch (Exception e) {
                    nodeInfo.put("input", log.getInputData());
                }
            } else {
                nodeInfo.put("input", new HashMap<>());
            }
            
            // Parse output
            if (log.getOutputData() != null && !log.getOutputData().isEmpty()) {
                try {
                    Map<String, Object> outputData = objectMapper.readValue(
                        log.getOutputData(),
                        new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}
                    );
                    nodeInfo.put("output", outputData);
                } catch (Exception e) {
                    nodeInfo.put("output", log.getOutputData());
                }
            } else {
                nodeInfo.put("output", null);
            }
            
            // Add error message if present
            if (log.getErrorMessage() != null && !log.getErrorMessage().isEmpty()) {
                nodeInfo.put("error", log.getErrorMessage());
            }
            
            nodes.add(nodeInfo);
        }
        timeline.put("nodes", nodes);
        
        return timeline;
    }
    
    @Transactional
    public WorkflowExecution retryWorkflow(Long execId, Long triggeredBy, Map<String, Object> params) {
        WorkflowExecution existing = executionRepository.findById(execId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + execId));
        
        if (existing.getStatus().equals(WorkflowExecution.STATUS_RUNNING)) {
            throw new RuntimeException("Execution is still running, cannot retry");
        }
        
        // Check retry count
        Integer maxRetries = existing.getMaxRetries();
        if (maxRetries == null) maxRetries = 3;
        Integer currentRetry = existing.getRetryCount();
        if (currentRetry == null) currentRetry = 0;
        
        if (currentRetry >= maxRetries) {
            throw new RuntimeException("Max retry count reached: " + maxRetries);
        }
        
        WorkflowExecution retry = new WorkflowExecution();
        retry.setWorkflowId(existing.getWorkflowId());
        retry.setStatus(WorkflowExecution.STATUS_PENDING);
        retry.setTriggerType(WorkflowExecution.TRIGGER_MANUAL);
        retry.setTriggeredBy(triggeredBy);
        retry.setCreatedAt(LocalDateTime.now());
        retry.setParentExecutionId(execId);
        retry.setRetryCount(currentRetry + 1);
        retry.setMaxRetries(maxRetries);
        
        // Use new params if provided, otherwise keep original
        if (params != null && !params.isEmpty()) {
            try {
                retry.setInputParams(new ObjectMapper().writeValueAsString(params));
            } catch (Exception e) {
                // Keep original params
                retry.setInputParams(existing.getInputParams());
            }
        } else {
            retry.setInputParams(existing.getInputParams());
        }
        
        retry = executionRepository.save(retry);
        
        try {
            workflowExecutor.execute(retry.getId(), params);
        } catch (Exception e) {
            // async execution will handle error
        }
        
        return retry;
    }
}
