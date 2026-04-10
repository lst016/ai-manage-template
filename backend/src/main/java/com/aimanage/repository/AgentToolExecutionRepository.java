package com.aimanage.repository;

import com.aimanage.entity.AgentToolExecution;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentToolExecutionRepository extends JpaRepository<AgentToolExecution, Long> {
    List<AgentToolExecution> findByAgentId(Long agentId);
    List<AgentToolExecution> findByToolId(Long toolId);
    List<AgentToolExecution> findByAgentIdOrderByExecutedAtDesc(Long agentId);
}
