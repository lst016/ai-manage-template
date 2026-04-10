package com.aimanage.repository;

import com.aimanage.entity.OrchestrationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrchestrationLogRepository extends JpaRepository<OrchestrationLog, Long> {
    List<OrchestrationLog> findByExecutionIdOrderByStartedAt(Long executionId);
}
