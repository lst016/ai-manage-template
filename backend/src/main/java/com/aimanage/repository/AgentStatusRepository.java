package com.aimanage.repository;

import com.aimanage.entity.AgentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AgentStatusRepository extends JpaRepository<AgentStatus, Long> {
    Optional<AgentStatus> findByAgentId(Long agentId);
}
