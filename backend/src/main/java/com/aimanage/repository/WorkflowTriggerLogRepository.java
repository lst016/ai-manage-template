package com.aimanage.repository;

import com.aimanage.entity.WorkflowTriggerLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkflowTriggerLogRepository extends JpaRepository<WorkflowTriggerLog, Long> {
    List<WorkflowTriggerLog> findByTriggerIdOrderByTriggeredAtDesc(Long triggerId);
    void deleteByTriggerId(Long triggerId);
}
