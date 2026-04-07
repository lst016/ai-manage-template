package com.aimanage.repository;

import com.aimanage.entity.AiTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiTaskRepository extends JpaRepository<AiTask, Long> {
    List<AiTask> findTop50ByOrderByCreatedAtDesc();
    List<AiTask> findByStatus(String status);
}
