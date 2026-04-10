package com.aimanage.repository;

import com.aimanage.entity.AgentToolBinding;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AgentToolBindingRepository extends JpaRepository<AgentToolBinding, Long> {
    List<AgentToolBinding> findByAgentId(Long agentId);
    List<AgentToolBinding> findByAgentIdAndEnabledTrue(Long agentId);
    Optional<AgentToolBinding> findByAgentIdAndToolId(Long agentId, Long toolId);
}
