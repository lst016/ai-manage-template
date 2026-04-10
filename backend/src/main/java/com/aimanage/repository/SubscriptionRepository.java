package com.aimanage.repository;

import com.aimanage.entity.Subscription;
import com.aimanage.entity.enums.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    Optional<Subscription> findByTenantId(Long tenantId);
    List<Subscription> findByStatus(SubscriptionStatus status);
    List<Subscription> findByEndDateBefore(LocalDateTime date);
    List<Subscription> findByStatusAndEndDateBefore(SubscriptionStatus status, LocalDateTime date);
}
