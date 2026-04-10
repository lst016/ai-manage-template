package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.AgentOpsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/agent-ops")
public class AgentOpsController {
    @Autowired
    private AgentOpsService service;

    @PostMapping("/metrics")
    public AgentMetrics recordMetric(@RequestBody java.util.Map<String, Object> body) {
        return service.recordMetric(
                Long.valueOf(body.get("agentId").toString()),
                (String) body.get("metricType"),
                new BigDecimal(body.get("metricValue").toString()),
                (String) body.get("unit")
        );
    }

    @GetMapping("/metrics/{agentId}")
    public List<AgentMetrics> getMetrics(@PathVariable Long agentId) {
        return service.getMetrics(agentId);
    }

    @GetMapping("/metrics/{agentId}/{metricType}")
    public List<AgentMetrics> getMetricsByType(@PathVariable Long agentId, @PathVariable String metricType) {
        return service.getMetricsByType(agentId, metricType);
    }

    @PostMapping("/status")
    public AgentStatus updateStatus(@RequestBody java.util.Map<String, String> body) {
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
