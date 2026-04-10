package com.aimanage.repository;

import com.aimanage.entity.AgentTeamExecution;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentTeamExecutionRepository extends JpaRepository<AgentTeamExecution, Long> {
    List<AgentTeamExecution> findByTeamIdOrderByStartedAtDesc(Long teamId);
    List<AgentTeamExecution> findByStatus(AgentTeamExecution.ExecutionStatus status);
}
