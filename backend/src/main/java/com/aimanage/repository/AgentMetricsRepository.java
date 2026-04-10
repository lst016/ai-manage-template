package com.aimanage.repository;

import com.aimanage.entity.AgentMetrics;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentMetricsRepository extends JpaRepository<AgentMetrics, Long> {
    List<AgentMetrics> findByAgentId(Long agentId);
    List<AgentMetrics> findByAgentIdAndMetricType(Long agentId, String metricType);
}
