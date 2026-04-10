package com.aimanage.repository;

import com.aimanage.entity.AlertRule;
import com.aimanage.entity.enums.AlertSeverity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRuleRepository extends JpaRepository<AlertRule, Long> {
    Optional<AlertRule> findByAlertKey(String alertKey);
    List<AlertRule> findByEnabledTrue();
    List<AlertRule> findByMetricKey(String metricKey);
    List<AlertRule> findBySeverity(AlertSeverity severity);
    boolean existsByAlertKey(String alertKey);
}
