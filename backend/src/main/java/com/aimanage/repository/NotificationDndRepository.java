package com.aimanage.repository;

import com.aimanage.entity.NotificationDnd;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface NotificationDndRepository extends JpaRepository<NotificationDnd, Long> {
    
    Optional<NotificationDnd> findByUserId(Long userId);
    
    void deleteByUserId(Long userId);
}
