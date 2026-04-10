package com.aimanage.repository;

import com.aimanage.entity.FlagMetrics;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FlagMetricsRepository extends JpaRepository<FlagMetrics, Long> {
    long countByFlagKeyAndExposureValue(String flagKey, String exposureValue);
    long countByFlagKey(String flagKey);
    Page<FlagMetrics> findByFlagKeyOrderByExposureTimeDesc(String flagKey, Pageable pageable);
}
