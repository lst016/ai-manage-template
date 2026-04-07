package com.aimanage.repository;

import com.aimanage.entity.Workflow;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkflowRepository extends JpaRepository<Workflow, Long> {
    
    Page<Workflow> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    List<Workflow> findByStatus(String status);
    
    List<Workflow> findByTriggerType(String triggerType);
}
