package com.aimanage.repository;

import com.aimanage.entity.NotificationItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationItemRepository extends JpaRepository<NotificationItem, Long> {
    List<NotificationItem> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<NotificationItem> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId);
    List<NotificationItem> findByUserIdAndPriority(Long userId, String priority);
    long countByUserIdAndIsReadFalse(Long userId);
}
