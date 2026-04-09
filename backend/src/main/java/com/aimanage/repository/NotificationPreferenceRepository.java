package com.aimanage.repository;

import com.aimanage.entity.NotificationPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Long> {
    List<NotificationPreference> findByUserId(Long userId);
}
