package com.aimanage.repository;

import com.aimanage.entity.AnalyticsAnomaly;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnalyticsAnomalyRepository extends JpaRepository<AnalyticsAnomaly, Long> {
    List<AnalyticsAnomaly> findByTableName(String tableName);
    List<AnalyticsAnomaly> findByStatus(String status);
    List<AnalyticsAnomaly> findBySeverityGreaterThan(Double severity);
}
