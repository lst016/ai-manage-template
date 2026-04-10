package com.aimanage.repository;

import com.aimanage.entity.AgentTool;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentToolRepository extends JpaRepository<AgentTool, Long> {
    List<AgentTool> findByStatus(String status);
    List<AgentTool> findByCategory(String category);
}
