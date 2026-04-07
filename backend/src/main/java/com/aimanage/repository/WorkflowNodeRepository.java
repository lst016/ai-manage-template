package com.aimanage.repository;

import com.aimanage.entity.WorkflowNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkflowNodeRepository extends JpaRepository<WorkflowNode, Long> {
    
    List<WorkflowNode> findByWorkflowId(Long workflowId);
    
    Optional<WorkflowNode> findByWorkflowIdAndNodeId(Long workflowId, String nodeId);
    
    void deleteByWorkflowId(Long workflowId);
}
