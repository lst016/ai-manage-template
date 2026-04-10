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
}
