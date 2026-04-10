package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.AgentOpsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/agent-ops")
public class AgentOpsController {
    @Autowired
    private AgentOpsService service;

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return service.getStats();
    }
    
    @GetMapping("/stats/{agentId}")
    public Map<String, Object> getStatsByAgent(@PathVariable Long agentId) {
        return service.getStatsByAgent(agentId);
    }
    
    @GetMapping("/token-usage/{agentId}")
    public List<Map<String, Object>> getTokenUsage(@PathVariable Long agentId) {
        return service.getTokenUsage(agentId);
    }
    
    @GetMapping("/response-time/{agentId}")
    public Map<String, Object> getResponseTime(@PathVariable Long agentId) {
        return service.getResponseTime(agentId);
    }
    
    @PostMapping("/record")
    public void recordMetric(@RequestBody Map<String, Object> data) {
        service.recordMetric(
            Long.valueOf(data.get("agentId").toString()),
            (String) data.get("metricType"),
            new BigDecimal(data.get("value").toString())
        );
    }
    
    @GetMapping("/metrics/{agentId}")
    public List<AgentMetrics> getMetrics(@PathVariable Long agentId) {
        return service.getMetrics(agentId);
    }

    @PostMapping("/status")
    public AgentStatus updateStatus(@RequestBody Map<String, String> body) {
        return service.updateStatus(
                Long.valueOf(body.get("agentId")),
                body.get("status"),
                body.get("currentTask")
        );
    }

    @GetMapping("/status/{agentId}")
    public AgentStatus getStatus(@PathVariable Long agentId) {
        return service.getStatus(agentId);
    }

    @PostMapping("/heartbeat/{agentId}")
    public void heartbeat(@PathVariable Long agentId) {
        service.heartbeat(agentId);
    }
}
