package com.aimanage.repository;

import com.aimanage.entity.WorkflowExecution;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkflowExecutionRepository extends JpaRepository<WorkflowExecution, Long> {
    
    Page<WorkflowExecution> findByWorkflowIdOrderByCreatedAtDesc(Long workflowId, Pageable pageable);
    
    List<WorkflowExecution> findByWorkflowIdAndStatus(Long workflowId, String status);
    
    List<WorkflowExecution> findTop10ByWorkflowIdOrderByCreatedAtDesc(Long workflowId);
}
