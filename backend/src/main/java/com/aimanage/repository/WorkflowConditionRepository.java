package com.aimanage.repository;

import com.aimanage.entity.WorkflowCondition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkflowConditionRepository extends JpaRepository<WorkflowCondition, Long> {
    List<WorkflowCondition> findByWorkflowId(Long workflowId);
    List<WorkflowCondition> findByNodeId(Long nodeId);
    List<WorkflowCondition> findByWorkflowIdOrderByPriorityAsc(Long workflowId);
}
