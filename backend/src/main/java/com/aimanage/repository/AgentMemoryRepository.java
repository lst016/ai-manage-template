package com.aimanage.repository;

import com.aimanage.entity.AgentMemory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentMemoryRepository extends JpaRepository<AgentMemory, Long> {
    List<AgentMemory> findByAgentId(Long agentId);
    List<AgentMemory> findByAgentIdAndMemoryType(Long agentId, String memoryType);
    List<AgentMemory> findByAgentIdOrderByImportanceDesc(Long agentId);
}
