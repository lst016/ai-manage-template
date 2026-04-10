package com.aimanage.controller;

import com.aimanage.service.WorkflowConditionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow-condition")
public class WorkflowConditionController {
    
    @Autowired
    private WorkflowConditionService service;
    
    @GetMapping("/list")
    public Result<List<Map<String, Object>>> list(@RequestParam Long workflowId) {
        return Result.success(service.listByWorkflow(workflowId));
    }
    
    @PostMapping("/create")
    public Result<Map<String, Object>> create(@RequestBody Map<String, Object> params) {
        return Result.success(service.create(params));
    }
    
    @PutMapping("/{id}")
    public Result<Map<String, Object>> update(@PathVariable Long id, @RequestBody Map<String, Object> params) {
        return Result.success(service.update(id, params));
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.success(null);
    }
    
    @PostMapping("/evaluate")
    public Result<Map<String, Object>> evaluate(@RequestBody Map<String, Object> params) {
        Long workflowId = ((Number) params.get("workflowId")).longValue();
        @SuppressWarnings("unchecked")
        Map<String, Object> context = (Map<String, Object>) params.get("context");
        return Result.success(service.evaluateCondition(workflowId, context != null ? context : new java.util.HashMap<>()));
    }
}
