package com.aimanage.controller;

import com.aimanage.entity.AgentTool;
import com.aimanage.entity.AgentToolBinding;
import com.aimanage.entity.AgentToolExecution;
import com.aimanage.service.AgentToolService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/agent-tool")
public class AgentToolController {
    @Autowired
    private AgentToolService service;
    
    // Tool CRUD
    @GetMapping("/list")
    public Map<String, Object> listTools(@RequestParam(required = false) String status, @RequestParam(required = false) String category) {
        List<AgentTool> tools;
        if (status != null) {
            tools = service.getActiveTools();
        } else if (category != null) {
            tools = service.getToolsByCategory(category);
        } else {
            tools = service.getAllTools();
        }
        return Map.of("code", 0, "data", tools);
    }
    
    @PostMapping("/create")
    public Map<String, Object> createTool(@RequestBody Map<String, Object> body) {
        AgentTool tool = service.createTool(
            (String) body.get("name"),
            (String) body.get("description"),
            (String) body.get("category"),
            (String) body.get("paramSchema"),
            (String) body.get("code")
        );
        return Map.of("code", 0, "data", tool);
    }
    
    @PutMapping("/{id}")
    public Map<String, Object> updateTool(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        AgentTool tool = service.updateTool(
            id,
            (String) body.get("name"),
            (String) body.get("description"),
            (String) body.get("category"),
            (String) body.get("paramSchema"),
            (String) body.get("code"),
            (String) body.get("status")
        );
        return Map.of("code", 0, "data", tool);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteTool(@PathVariable Long id) {
        service.deleteTool(id);
        return Map.of("code", 0, "message", "Tool deleted");
    }
    
    // Tool Binding
    @GetMapping("/agent/{agentId}")
    public Map<String, Object> getToolsForAgent(@PathVariable Long agentId) {
        List<AgentTool> tools = service.getToolsForAgent(agentId);
        return Map.of("code", 0, "data", tools);
    }
    
    @PostMapping("/bind")
    public Map<String, Object> bindTool(@RequestBody Map<String, Object> body) {
        AgentToolBinding binding = service.bindTool(
            Long.valueOf(body.get("agentId").toString()),
            Long.valueOf(body.get("toolId").toString()),
            (String) body.get("config")
        );
        return Map.of("code", 0, "data", binding);
    }
    
    @DeleteMapping("/unbind")
    public Map<String, Object> unbindTool(@RequestBody Map<String, Object> body) {
        service.unbindTool(
            Long.valueOf(body.get("agentId").toString()),
            Long.valueOf(body.get("toolId").toString())
        );
        return Map.of("code", 0, "message", "Tool unbound");
    }
    
    // Tool Execution
    @PostMapping("/execute")
    public Map<String, Object> executeTool(@RequestBody Map<String, Object> body) {
        AgentToolExecution execution = service.executeTool(
            Long.valueOf(body.get("agentId").toString()),
            Long.valueOf(body.get("toolId").toString()),
            (String) body.get("inputParams")
        );
        return Map.of("code", 0, "data", execution);
    }
    
    @GetMapping("/execution/{agentId}")
    public Map<String, Object> getExecutionHistory(@PathVariable Long agentId) {
        List<AgentToolExecution> executions = service.getExecutionHistory(agentId);
        return Map.of("code", 0, "data", executions);
    }
}
