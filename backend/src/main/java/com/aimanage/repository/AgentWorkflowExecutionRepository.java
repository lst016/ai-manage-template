package com.aimanage.repository;

import com.aimanage.entity.AgentWorkflowExecution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgentWorkflowExecutionRepository extends JpaRepository<AgentWorkflowExecution, Long> {
    List<AgentWorkflowExecution> findByWorkflowIdOrderByStartedAtDesc(Long workflowId);
    List<AgentWorkflowExecution> findByStatus(String status);
}
