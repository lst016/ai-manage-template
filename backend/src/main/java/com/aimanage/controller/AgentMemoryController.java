package com.aimanage.controller;

import com.aimanage.entity.AgentMemory;
import com.aimanage.service.AgentMemoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/agent-memory")
public class AgentMemoryController {
    @Autowired
    private AgentMemoryService service;
    
    @GetMapping("/list")
    public Map<String, Object> listMemories(
            @RequestParam(required = false) Long agentId,
            @RequestParam(required = false) String memoryType) {
        List<AgentMemory> memories;
        if (agentId != null && memoryType != null) {
            memories = service.getMemoriesByType(agentId, memoryType);
        } else if (agentId != null) {
            memories = service.getMemories(agentId);
        } else {
            memories = service.getAllMemories();
        }
        return Map.of("code", 0, "data", memories);
    }

    @GetMapping("/{agentId}")
    public Map<String, Object> getMemories(@PathVariable Long agentId) {
        List<AgentMemory> memories = service.getMemories(agentId);
        return Map.of("code", 0, "data", memories);
    }
    
    @GetMapping("/{agentId}/type/{memoryType}")
    public Map<String, Object> getMemoriesByType(@PathVariable Long agentId, @PathVariable String memoryType) {
        List<AgentMemory> memories = service.getMemoriesByType(agentId, memoryType);
        return Map.of("code", 0, "data", memories);
    }
    
    @GetMapping("/{agentId}/important")
    public Map<String, Object> getImportantMemories(@PathVariable Long agentId) {
        List<AgentMemory> memories = service.getImportantMemories(agentId);
        return Map.of("code", 0, "data", memories);
    }
    
    @GetMapping("/{agentId}/search")
    public Map<String, Object> searchMemories(@PathVariable Long agentId, @RequestParam String keyword) {
        List<AgentMemory> memories = service.searchMemories(agentId, keyword);
        return Map.of("code", 0, "data", memories);
    }
    
    @PostMapping
    public Map<String, Object> createMemory(@RequestBody Map<String, Object> body) {
        AgentMemory memory = service.createMemory(
            Long.valueOf(body.get("agentId").toString()),
            (String) body.get("content"),
            (String) body.get("memoryType"),
            body.get("importance") != null ? Integer.valueOf(body.get("importance").toString()) : null,
            (String) body.get("tags")
        );
        return Map.of("code", 0, "data", memory);
    }
    
    @PutMapping("/{id}")
    public Map<String, Object> updateMemory(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        AgentMemory memory = service.updateMemory(
            id,
            (String) body.get("content"),
            body.get("importance") != null ? Integer.valueOf(body.get("importance").toString()) : null,
            (String) body.get("tags")
        );
        return Map.of("code", 0, "data", memory);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteMemory(@PathVariable Long id) {
        service.deleteMemory(id);
        return Map.of("code", 0, "message", "Memory deleted");
    }
    
    @PostMapping("/{id}/access")
    public Map<String, Object> accessMemory(@PathVariable Long id) {
        service.accessMemory(id);
        return Map.of("code", 0, "message", "Memory accessed");
    }
}
