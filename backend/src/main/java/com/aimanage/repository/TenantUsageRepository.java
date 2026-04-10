package com.aimanage.repository;

import com.aimanage.entity.TenantUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TenantUsageRepository extends JpaRepository<TenantUsage, Long> {
    List<TenantUsage> findByTenantId(Long tenantId);
    Optional<TenantUsage> findByTenantIdAndPeriodStart(Long tenantId, LocalDateTime periodStart);
    List<TenantUsage> findByTenantIdAndPeriodStartBetween(Long tenantId, LocalDateTime start, LocalDateTime end);
}
