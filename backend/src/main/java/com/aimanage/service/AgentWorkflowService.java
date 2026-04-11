package com.aimanage.service;

import com.aimanage.entity.AgentWorkflow;
import com.aimanage.entity.AgentWorkflowExecution;
import com.aimanage.repository.AgentWorkflowExecutionRepository;
import com.aimanage.repository.AgentWorkflowRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentWorkflowService {
    
    @Autowired
    private AgentWorkflowRepository workflowRepository;
    
    @Autowired
    private AgentWorkflowExecutionRepository executionRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // ==================== Workflow CRUD ====================
    
    public AgentWorkflow createWorkflow(AgentWorkflow workflow) {
        workflow.setCreatedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        return workflowRepository.save(workflow);
    }
    
    public AgentWorkflow updateWorkflow(Long id, AgentWorkflow workflow) {
        AgentWorkflow existing = workflowRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
        existing.setName(workflow.getName());
        existing.setDescription(workflow.getDescription());
        existing.setTeamId(workflow.getTeamId());
        existing.setWorkflowConfig(workflow.getWorkflowConfig());
        existing.setStatus(workflow.getStatus());
        existing.setUpdatedAt(LocalDateTime.now());
        return workflowRepository.save(existing);
    }
    
    public void deleteWorkflow(Long id) {
        // Delete all executions first
        executionRepository.findByWorkflowIdOrderByStartedAtDesc(id)
            .forEach(exec -> executionRepository.deleteById(exec.getId()));
        workflowRepository.deleteById(id);
    }
    
    public AgentWorkflow getWorkflow(Long id) {
        return workflowRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
    }
    
    public List<AgentWorkflow> listWorkflows() {
        return workflowRepository.findAll();
    }
    
    public List<AgentWorkflow> listWorkflowsByStatus(String status) {
        return workflowRepository.findByStatus(status);
    }
    
    public List<AgentWorkflow> listWorkflowsByTeam(Long teamId) {
        return workflowRepository.findByTeamId(teamId);
    }
    
    public AgentWorkflow activateWorkflow(Long id) {
        AgentWorkflow workflow = getWorkflow(id);
        workflow.setStatus("ACTIVE");
        workflow.setUpdatedAt(LocalDateTime.now());
        return workflowRepository.save(workflow);
    }
    
    public AgentWorkflow pauseWorkflow(Long id) {
        AgentWorkflow workflow = getWorkflow(id);
        workflow.setStatus("PAUSED");
        workflow.setUpdatedAt(LocalDateTime.now());
        return workflowRepository.save(workflow);
    }
    
    // ==================== Workflow Execution ====================
    
    public AgentWorkflowExecution executeWorkflow(Long workflowId) {
        AgentWorkflow workflow = getWorkflow(workflowId);
        
        AgentWorkflowExecution execution = new AgentWorkflowExecution();
        execution.setWorkflowId(workflowId);
        execution.setStatus("RUNNING");
        execution.setProgress(0);
        execution.setStartedAt(LocalDateTime.now());
        execution = executionRepository.save(execution);
        
        try {
            // Parse workflow config to get nodes
            String configStr = workflow.getWorkflowConfig();
            ObjectNode config = objectMapper.readValue(configStr, ObjectNode.class);
            
            ArrayNode nodes = config.has("nodes") ? (ArrayNode) config.get("nodes") : objectMapper.createArrayNode();
            int totalNodes = nodes.size();
            
            List<Map<String, Object>> nodeResults = new ArrayList<>();
            int processedNodes = 0;
            
            for (int i = 0; i < totalNodes; i++) {
                ObjectNode node = (ObjectNode) nodes.get(i);
                String nodeId = node.has("id") ? node.get("id").asText() : "node_" + i;
                String nodeType = node.has("type") ? node.get("type").asText() : "UNKNOWN";
                String nodeName = node.has("name") ? node.get("name").asText() : nodeId;
                
                // Simulate agent execution
                Map<String, Object> nodeResult = new HashMap<>();
                nodeResult.put("nodeId", nodeId);
                nodeResult.put("nodeName", nodeName);
                nodeResult.put("nodeType", nodeType);
                nodeResult.put("status", "COMPLETED");
                nodeResult.put("output", "Mock output for " + nodeType + " node: " + nodeName);
                nodeResult.put("executionTimeMs", 100 + (int)(Math.random() * 400));
                
                nodeResults.add(nodeResult);
                processedNodes++;
                
                // Update progress
                int progress = (int) ((processedNodes * 100.0) / totalNodes);
                execution.setProgress(progress);
                executionRepository.save(execution);
                
                // Small delay to simulate real execution
                Thread.sleep(50);
            }
            
            // Build final result
            ObjectNode result = objectMapper.createObjectNode();
            result.put("workflowName", workflow.getName());
            result.put("totalNodes", totalNodes);
            result.put("completedNodes", processedNodes);
            result.put("success", true);
            
            ArrayNode resultsArray = objectMapper.createArrayNode();
            for (Map<String, Object> nr : nodeResults) {
                resultsArray.add(objectMapper.valueToTree(nr));
            }
            result.set("nodeResults", resultsArray);
            
            execution.setResult(objectMapper.writeValueAsString(result));
            execution.setStatus("COMPLETED");
            execution.setProgress(100);
            execution.setCompletedAt(LocalDateTime.now());
            
        } catch (Exception e) {
            ObjectNode errorResult = objectMapper.createObjectNode();
            errorResult.put("error", e.getMessage());
            errorResult.put("success", false);

            try {
                execution.setResult(objectMapper.writeValueAsString(errorResult));
            } catch (Exception ex) {
                execution.setResult("{\"error\":\"" + e.getMessage() + "\"}");
            }
            execution.setStatus("FAILED");
            execution.setCompletedAt(LocalDateTime.now());
        }
        
        return executionRepository.save(execution);
    }
    
    public List<AgentWorkflowExecution> getWorkflowExecutions(Long workflowId) {
        return executionRepository.findByWorkflowIdOrderByStartedAtDesc(workflowId);
    }
    
    public AgentWorkflowExecution getExecution(Long executionId) {
        return executionRepository.findById(executionId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));
    }
    
    public AgentWorkflowExecution getActiveExecution(Long workflowId) {
        List<AgentWorkflowExecution> running = executionRepository.findByStatus("RUNNING")
            .stream()
            .filter(e -> e.getWorkflowId().equals(workflowId))
            .toList();
        return running.isEmpty() ? null : running.get(0);
    }
    
    public Map<String, Object> getWorkflowStats(Long workflowId) {
        List<AgentWorkflowExecution> executions = getWorkflowExecutions(workflowId);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalExecutions", executions.size());
        
        long completed = executions.stream().filter(e -> "COMPLETED".equals(e.getStatus())).count();
        long failed = executions.stream().filter(e -> "FAILED".equals(e.getStatus())).count();
        long running = executions.stream().filter(e -> "RUNNING".equals(e.getStatus())).count();
        
        stats.put("completed", completed);
        stats.put("failed", failed);
        stats.put("running", running);
        
        if (completed + failed > 0) {
            stats.put("successRate", (double) completed / (completed + failed) * 100);
        } else {
            stats.put("successRate", 0.0);
        }
        
        // Average execution time
        List<AgentWorkflowExecution> completedExecs = executions.stream()
            .filter(e -> "COMPLETED".equals(e.getStatus()) && e.getCompletedAt() != null)
            .toList();
        if (!completedExecs.isEmpty()) {
            double avgTime = completedExecs.stream()
                .mapToLong(e -> java.time.Duration.between(e.getStartedAt(), e.getCompletedAt()).toMillis())
                .average().orElse(0);
            stats.put("avgExecutionTimeMs", avgTime);
        }
        
        return stats;
    }
    
    // ==================== Workflow Validation ====================
    
    public Map<String, Object> validateWorkflow(AgentWorkflow workflow) {
        Map<String, Object> validation = new HashMap<>();
        List<String> errors = new ArrayList<>();
        List<String> warnings = new ArrayList<>();
        
        if (workflow.getName() == null || workflow.getName().trim().isEmpty()) {
            errors.add("Workflow name is required");
        }
        
        if (workflow.getWorkflowConfig() == null || workflow.getWorkflowConfig().isEmpty()) {
            errors.add("Workflow config is required");
        } else {
            try {
                ObjectNode config = objectMapper.readValue(workflow.getWorkflowConfig(), ObjectNode.class);
                if (!config.has("nodes")) {
                    warnings.add("Workflow config has no nodes defined");
                } else if (((ArrayNode) config.get("nodes")).isEmpty()) {
                    errors.add("Workflow must have at least one node");
                }
            } catch (Exception e) {
                errors.add("Invalid workflow config JSON: " + e.getMessage());
            }
        }
        
        validation.put("valid", errors.isEmpty());
        validation.put("errors", errors);
        validation.put("warnings", warnings);
        return validation;
    }
}
