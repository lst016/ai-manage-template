package com.aimanage.controller;

import com.aimanage.entity.Workflow;
import com.aimanage.entity.WorkflowTemplate;
import com.aimanage.service.WorkflowTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow-template")
public class WorkflowTemplateController {
    
    @Autowired
    private WorkflowTemplateService templateService;
    
    /**
     * List all templates, optionally filtered by category or status
     */
    @GetMapping("/list")
    public List<WorkflowTemplate> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status) {
        if (category != null && !category.isEmpty()) {
            return templateService.listByCategory(category);
        }
        if (status != null && !status.isEmpty()) {
            return templateService.listByStatus(status);
        }
        return templateService.listAll();
    }
    
    /**
     * List builtin templates only
     */
    @GetMapping("/builtin")
    public List<WorkflowTemplate> listBuiltin() {
        return templateService.listBuiltin();
    }
    
    @GetMapping("/{id}")
    public WorkflowTemplate getById(@PathVariable Long id) {
        return templateService.getById(id)
            .orElseThrow(() -> new RuntimeException("Template not found: " + id));
    }
    
    @PostMapping("/create")
    public WorkflowTemplate create(@RequestBody WorkflowTemplate template) {
        return templateService.create(template);
    }
    
    @PutMapping("/{id}")
    public WorkflowTemplate update(@PathVariable Long id, @RequestBody WorkflowTemplate template) {
        return templateService.update(id, template);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        templateService.delete(id);
        return Map.of("success", true, "message", "Template deleted");
    }
    
    /**
     * Create a workflow from a template
     */
    @PostMapping("/{id}/create-workflow")
    public Map<String, Object> createWorkflow(
            @PathVariable Long id,
            @RequestParam(required = false) Long createdBy) {
        Workflow workflow = templateService.createWorkflowFromTemplate(id, createdBy);
        return Map.of(
            "success", true,
            "workflowId", workflow.getId(),
            "workflowName", workflow.getName(),
            "message", "Workflow created from template"
        );
    }
}
