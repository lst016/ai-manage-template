package com.aimanage.repository;

import com.aimanage.entity.AiInsight;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AiInsightRepository extends JpaRepository<AiInsight, Long> {
    List<AiInsight> findByUserIdOrderByGeneratedAtDesc(Long userId);
    List<AiInsight> findByUserIdAndIsReadFalse(Long userId);
    List<AiInsight> findByTableNameAndUserId(String tableName, Long userId);
}
