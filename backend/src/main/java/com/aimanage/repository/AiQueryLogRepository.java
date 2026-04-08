package com.aimanage.repository;

import com.aimanage.entity.AiQueryLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiQueryLogRepository extends JpaRepository<AiQueryLog, Long> {
    
    List<AiQueryLog> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    @Query("SELECT l.tableName, COUNT(l) FROM AiQueryLog l WHERE l.tableName IS NOT NULL GROUP BY l.tableName ORDER BY COUNT(l) DESC")
    List<Object[]> findTableUsageStats();
    
    @Query("SELECT AVG(l.executionTimeMs) FROM AiQueryLog l WHERE l.executionTimeMs IS NOT NULL")
    Double findAverageExecutionTime();
}
