package com.aimanage.controller;

import com.aimanage.entity.AiAgent;
import com.aimanage.entity.AiAgentExecution;
import com.aimanage.service.AgentStudioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agent-studio")
@CrossOrigin(origins = "*")
public class AgentStudioController {
    
    @Autowired
    private AgentStudioService service;
    
    // Agent APIs
    @GetMapping("/agent/list")
    public ResponseEntity<?> listAgents() {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findAllAgents()));
    }
    
    @GetMapping("/agent/active")
    public ResponseEntity<?> activeAgents() {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findActiveAgents()));
    }
    
    @GetMapping("/agent/{id}")
    public ResponseEntity<?> getAgent(@PathVariable Long id) {
        AiAgent agent = service.findAgentById(id);
        if (agent == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", agent));
    }
    
    @PostMapping("/agent/create")
    public ResponseEntity<?> createAgent(@RequestBody AiAgent agent) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.createAgent(agent), "message", "创建成功"));
    }
    
    @PutMapping("/agent/{id}")
    public ResponseEntity<?> updateAgent(@PathVariable Long id, @RequestBody AiAgent agent) {
        AiAgent updated = service.updateAgent(id, agent);
        if (updated == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", updated, "message", "更新成功"));
    }
    
    @DeleteMapping("/agent/{id}")
    public ResponseEntity<?> deleteAgent(@PathVariable Long id) {
        service.deleteAgent(id);
        return ResponseEntity.ok(Map.of("code", 0, "message", "删除成功"));
    }
    
    @PostMapping("/agent/{id}/toggle")
    public ResponseEntity<?> toggleAgent(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.toggleAgentActive(id), "message", "状态切换成功"));
    }
    
    // Execution APIs
    @PostMapping("/agent/{id}/execute")
    public ResponseEntity<?> executeAgent(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String userMessage = request.get("message");
        if (userMessage == null || userMessage.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("code", 400, "message", "message 不能为空"));
        }
        String response = service.executeAgent(id, userMessage);
        if (response == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("code", 0, "data", Map.of("response", response)));
    }
    
    @GetMapping("/execution/history/{agentId}")
    public ResponseEntity<?> getHistory(@PathVariable Long agentId, @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.getExecutionHistory(agentId, limit)));
    }
    
    @GetMapping("/execution/{id}")
    public ResponseEntity<?> getExecution(@PathVariable Long id) {
        AiAgentExecution execution = service.getExecutionById(id);
        if (execution == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", execution));
    }
}
