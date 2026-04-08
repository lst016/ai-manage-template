package com.aimanage.controller;

import com.aimanage.entity.Workflow;
import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.service.WorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow")
public class WorkflowController {
    
    @Autowired
    private WorkflowService workflowService;
    
    @GetMapping("/list")
    public Page<Workflow> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return workflowService.listWorkflows(pageable);
    }
    
    @GetMapping("/{id}")
    public Workflow getById(@PathVariable Long id) {
        return workflowService.getWorkflow(id)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
    }
    
    @PostMapping("/create")
    public Workflow create(@RequestBody Workflow workflow) {
        return workflowService.createWorkflow(workflow);
    }
    
    @PutMapping("/{id}")
    public Workflow update(@PathVariable Long id, @RequestBody Workflow workflow) {
        return workflowService.updateWorkflow(id, workflow);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return Map.of("success", true, "message", "Workflow deleted");
    }
    
    @PostMapping("/{id}/execute")
    public Map<String, Object> execute(
            @PathVariable Long id,
            @RequestParam(required = false) Long triggeredBy,
            @RequestBody(required = false) Map<String, Object> params) {
        WorkflowExecution execution = workflowService.executeWorkflow(id, triggeredBy, params);
        return Map.of(
            "success", true,
            "executionId", execution.getId(),
            "status", execution.getStatus()
        );
    }
    
    @GetMapping("/{id}/executions")
    public Page<WorkflowExecution> getExecutions(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return workflowService.getExecutions(id, pageable);
    }
    
    @GetMapping("/execution/{execId}")
    public WorkflowExecution getExecutionDetail(@PathVariable Long execId) {
        return workflowService.getExecutionDetail(execId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + execId));
    }
    
    @GetMapping("/execution/{execId}/logs")
    public List<WorkflowNodeLog> getNodeLogs(@PathVariable Long execId) {
        return workflowService.getNodeLogs(execId);
    }
    
    /**
     * Get execution timeline with detailed node information
     */
    @GetMapping("/execution/{execId}/timeline")
    public Map<String, Object> getExecutionTimeline(@PathVariable Long execId) {
        return workflowService.getExecutionTimeline(execId);
    }
    
    /**
     * Retry a failed execution
     */
    @PostMapping("/execution/{execId}/retry")
    public Map<String, Object> retryExecution(
            @PathVariable Long execId,
            @RequestParam(required = false) Long triggeredBy,
            @RequestBody(required = false) Map<String, Object> params) {
        WorkflowExecution execution = workflowService.retryWorkflow(execId, triggeredBy, params);
        return Map.of(
            "success", true,
            "executionId", execution.getId(),
            "status", execution.getStatus(),
            "retryCount", execution.getRetryCount()
        );
    }
}
