package com.aimanage.controller;

import com.aimanage.entity.AgentWorkflow;
import com.aimanage.entity.AgentWorkflowExecution;
import com.aimanage.service.AgentWorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agent-workflow")
@CrossOrigin(origins = "*")
public class AgentWorkflowController {
    
    @Autowired
    private AgentWorkflowService workflowService;
    
    // ==================== Workflow CRUD ====================
    
    @PostMapping("/create")
    public Map<String, Object> createWorkflow(@RequestBody AgentWorkflow workflow) {
        AgentWorkflow created = workflowService.createWorkflow(workflow);
        return Map.of(
            "success", true,
            "id", created.getId(),
            "workflow", created
        );
    }
    
    @PutMapping("/{id}")
    public Map<String, Object> updateWorkflow(@PathVariable Long id, @RequestBody AgentWorkflow workflow) {
        AgentWorkflow updated = workflowService.updateWorkflow(id, workflow);
        return Map.of("success", true, "workflow", updated);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteWorkflow(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return Map.of("success", true, "message", "Workflow deleted");
    }
    
    @GetMapping("/{id}")
    public Map<String, Object> getWorkflow(@PathVariable Long id) {
        AgentWorkflow workflow = workflowService.getWorkflow(id);
        return Map.of("success", true, "workflow", workflow);
    }
    
    @GetMapping("/list")
    public Map<String, Object> listWorkflows(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long teamId) {
        List<AgentWorkflow> workflows;
        if (status != null) {
            workflows = workflowService.listWorkflowsByStatus(status);
        } else if (teamId != null) {
            workflows = workflowService.listWorkflowsByTeam(teamId);
        } else {
            workflows = workflowService.listWorkflows();
        }
        return Map.of("success", true, "workflows", workflows);
    }
    
    @PostMapping("/{id}/activate")
    public Map<String, Object> activateWorkflow(@PathVariable Long id) {
        AgentWorkflow workflow = workflowService.activateWorkflow(id);
        return Map.of("success", true, "workflow", workflow);
    }
    
    @PostMapping("/{id}/pause")
    public Map<String, Object> pauseWorkflow(@PathVariable Long id) {
        AgentWorkflow workflow = workflowService.pauseWorkflow(id);
        return Map.of("success", true, "workflow", workflow);
    }
    
    @PostMapping("/validate")
    public Map<String, Object> validateWorkflow(@RequestBody AgentWorkflow workflow) {
        Map<String, Object> validation = workflowService.validateWorkflow(workflow);
        return Map.of("success", true, "validation", validation);
    }
    
    // ==================== Workflow Execution ====================
    
    @PostMapping("/{id}/execute")
    public Map<String, Object> executeWorkflow(@PathVariable Long id) {
        AgentWorkflowExecution execution = workflowService.executeWorkflow(id);
        return Map.of(
            "success", true,
            "execution", execution
        );
    }
    
    @GetMapping("/{id}/executions")
    public Map<String, Object> getWorkflowExecutions(@PathVariable Long id) {
        List<AgentWorkflowExecution> executions = workflowService.getWorkflowExecutions(id);
        return Map.of("success", true, "executions", executions);
    }
    
    @GetMapping("/execution/{executionId}")
    public Map<String, Object> getExecution(@PathVariable Long executionId) {
        AgentWorkflowExecution execution = workflowService.getExecution(executionId);
        return Map.of("success", true, "execution", execution);
    }
    
    @GetMapping("/{id}/active-execution")
    public Map<String, Object> getActiveExecution(@PathVariable Long id) {
        AgentWorkflowExecution execution = workflowService.getActiveExecution(id);
        return Map.of(
            "success", true,
            "hasActive", execution != null,
            "execution", execution != null ? execution : ""
        );
    }
    
    @GetMapping("/{id}/stats")
    public Map<String, Object> getWorkflowStats(@PathVariable Long id) {
        Map<String, Object> stats = workflowService.getWorkflowStats(id);
        return Map.of("success", true, "stats", stats);
    }
}
