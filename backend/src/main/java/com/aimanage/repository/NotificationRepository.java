package com.aimanage.repository;

import com.aimanage.entity.SysNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<SysNotification, Long> {
    List<SysNotification> findByUserIdOrderByCreatedAtDesc(Long userId);
}
