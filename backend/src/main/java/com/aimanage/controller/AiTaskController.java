package com.aimanage.controller;

import com.aimanage.entity.AiTask;
import com.aimanage.service.AiTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-task")
public class AiTaskController {
    
    @Autowired
    private AiTaskService aiTaskService;
    
    @GetMapping("/list")
    public List<AiTask> list() {
        return aiTaskService.listTasks();
    }
    
    @GetMapping("/{id}")
    public AiTask getById(@PathVariable Long id) {
        return aiTaskService.getTask(id)
            .orElseThrow(() -> new RuntimeException("Task not found: " + id));
    }
    
    @PostMapping("/{id}/cancel")
    public Map<String, Object> cancel(@PathVariable Long id) {
        aiTaskService.cancelTask(id);
        return Map.of("success", true);
    }
}
