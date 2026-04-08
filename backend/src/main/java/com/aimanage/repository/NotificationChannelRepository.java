package com.aimanage.repository;

import com.aimanage.entity.NotificationChannel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationChannelRepository extends JpaRepository<NotificationChannel, Long> {
    List<NotificationChannel> findByIsActiveTrue();
    Optional<NotificationChannel> findByIsDefaultTrue();
    List<NotificationChannel> findByTypeOrderByCreatedAtDesc(String type);
}
