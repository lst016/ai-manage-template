package com.aimanage.repository;

import com.aimanage.entity.WorkflowTrigger;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkflowTriggerRepository extends JpaRepository<WorkflowTrigger, Long> {
    List<WorkflowTrigger> findByIsEnabledTrue();
    List<WorkflowTrigger> findByWorkflowId(Long workflowId);
}
