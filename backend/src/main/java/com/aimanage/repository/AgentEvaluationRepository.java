package com.aimanage.repository;

import com.aimanage.entity.AgentEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentEvaluationRepository extends JpaRepository<AgentEvaluation, Long> {
    List<AgentEvaluation> findByAgentId(Long agentId);
    List<AgentEvaluation> findByStatus(String status);
}
