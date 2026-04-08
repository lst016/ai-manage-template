package com.aimanage.repository;

import com.aimanage.entity.WorkflowTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkflowTemplateRepository extends JpaRepository<WorkflowTemplate, Long> {
    List<WorkflowTemplate> findByCategoryOrderByCreatedAtDesc(String category);
    List<WorkflowTemplate> findAllByOrderByCreatedAtDesc();
    List<WorkflowTemplate> findByStatusOrderByCreatedAtDesc(String status);
    List<WorkflowTemplate> findByBuiltinTrueOrderByCreatedAtDesc();
}
