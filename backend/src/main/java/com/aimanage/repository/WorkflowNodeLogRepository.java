package com.aimanage.repository;

import com.aimanage.entity.WorkflowNodeLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkflowNodeLogRepository extends JpaRepository<WorkflowNodeLog, Long> {
    
    List<WorkflowNodeLog> findByExecutionIdOrderByStartedAtAsc(Long executionId);
    
    List<WorkflowNodeLog> findByExecutionIdAndNodeId(Long executionId, String nodeId);
}
