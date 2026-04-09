package com.aimanage.repository;

import com.aimanage.entity.NotificationAgg;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationAggRepository extends JpaRepository<NotificationAgg, Long> {
    
    List<NotificationAgg> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    Page<NotificationAgg> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    List<NotificationAgg> findByIsReadFalseOrderByCreatedAtDesc();
    
    Page<NotificationAgg> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    @Query("SELECT COUNT(n) FROM NotificationAgg n WHERE n.userId = :userId AND n.isRead = false")
    Long countUnreadByUserId(@Param("userId") Long userId);
    
    @Query("SELECT n.priority, COUNT(n) FROM NotificationAgg n WHERE n.userId = :userId GROUP BY n.priority")
    List<Object[]> countByUserIdGroupByPriority(@Param("userId") Long userId);
}
