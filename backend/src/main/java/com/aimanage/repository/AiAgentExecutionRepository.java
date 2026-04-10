package com.aimanage.repository;

import com.aimanage.entity.AiAgentExecution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiAgentExecutionRepository extends JpaRepository<AiAgentExecution, Long> {
    List<AiAgentExecution> findByAgentIdOrderByCreatedAtDesc(Long agentId);
    List<AiAgentExecution> findTop10ByAgentIdOrderByCreatedAtDesc(Long agentId);
    List<AiAgentExecution> findByStatus(String status);
}
