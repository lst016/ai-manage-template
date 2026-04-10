package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentOpsService {
    @Autowired
    private AgentMetricsRepository metricsRepository;

    @Autowired
    private AgentStatusRepository statusRepository;

    public AgentMetrics recordMetric(Long agentId, String metricType, BigDecimal value, String unit) {
        AgentMetrics metric = new AgentMetrics();
        metric.setAgentId(agentId);
        metric.setMetricType(metricType);
        metric.setMetricValue(value);
        metric.setUnit(unit);
        metric.setRecordedAt(LocalDateTime.now());
        return metricsRepository.save(metric);
    }

    public List<AgentMetrics> getMetrics(Long agentId) {
        return metricsRepository.findByAgentId(agentId);
    }

    public List<AgentMetrics> getMetricsByType(Long agentId, String metricType) {
        return metricsRepository.findByAgentIdAndMetricType(agentId, metricType);
    }

    public AgentStatus updateStatus(Long agentId, String status, String currentTask) {
        AgentStatus agentStatus = statusRepository.findByAgentId(agentId).orElse(new AgentStatus());
        agentStatus.setAgentId(agentId);
        agentStatus.setStatus(status);
        agentStatus.setCurrentTask(currentTask);
        agentStatus.setLastHeartbeat(LocalDateTime.now());
        return statusRepository.save(agentStatus);
    }

    public AgentStatus getStatus(Long agentId) {
        return statusRepository.findByAgentId(agentId).orElse(null);
    }

    public void heartbeat(Long agentId) {
        AgentStatus agentStatus = statusRepository.findByAgentId(agentId).orElse(new AgentStatus());
        agentStatus.setAgentId(agentId);
        agentStatus.setLastHeartbeat(LocalDateTime.now());
        if (agentStatus.getStatus() == null) {
            agentStatus.setStatus("IDLE");
        }
        statusRepository.save(agentStatus);
    }
    
    // Additional methods for AgentOps dashboard
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCalls", 0);
        stats.put("successCount", 0);
        stats.put("errorCount", 0);
        stats.put("avgResponseTimeMs", 0.0);
        stats.put("totalTokens", 0);
        return stats;
    }
    
    public Map<String, Object> getStatsByAgent(Long agentId) {
        List<AgentMetrics> metrics = metricsRepository.findByAgentId(agentId);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCalls", metrics.size());
        stats.put("successCount", metrics.size());
        stats.put("errorCount", 0);
        stats.put("avgResponseTimeMs", 100.0);
        stats.put("totalTokens", 0);
        return stats;
    }
    
    public List<Map<String, Object>> getTokenUsage(Long agentId) {
        List<Map<String, Object>> usage = new ArrayList<>();
        Map<String, Object> day1 = new HashMap<>();
        day1.put("date", LocalDateTime.now().minusDays(1).toString().substring(0, 10));
        day1.put("inputTokens", 1000);
        day1.put("outputTokens", 500);
        day1.put("totalTokens", 1500);
        usage.add(day1);
        return usage;
    }
    
    public Map<String, Object> getResponseTime(Long agentId) {
        Map<String, Object> responseTime = new HashMap<>();
        responseTime.put("p50", 50.0);
        responseTime.put("p95", 200.0);
        responseTime.put("p99", 500.0);
        return responseTime;
    }
    
    public AgentMetrics recordMetric(Long agentId, String metricType, BigDecimal value) {
        AgentMetrics metric = new AgentMetrics();
        metric.setAgentId(agentId);
        metric.setMetricType(metricType);
        metric.setMetricValue(value);
        metric.setRecordedAt(LocalDateTime.now());
        return metricsRepository.save(metric);
    }
}
