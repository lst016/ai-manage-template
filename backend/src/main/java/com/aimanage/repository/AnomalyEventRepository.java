package com.aimanage.repository;

import com.aimanage.entity.AnomalyEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 异常事件 Repository
 */
@Repository
public interface AnomalyEventRepository extends JpaRepository<AnomalyEvent, Long> {
    
    List<AnomalyEvent> findByTenantIdAndDetectedAtBetween(Long tenantId, LocalDateTime start, LocalDateTime end);
    
    List<AnomalyEvent> findBySeverity(AnomalyEvent.AnomalySeverity severity);
    
    @Query("SELECT a FROM AnomalyEvent a WHERE a.tenantId = :tenantId AND a.detectedAt BETWEEN :start AND :end ORDER BY a.detectedAt DESC")
    List<AnomalyEvent> findEventsByTenantAndTimeRange(@Param("tenantId") Long tenantId, 
                                                       @Param("start") LocalDateTime start, 
                                                       @Param("end") LocalDateTime end);
}
