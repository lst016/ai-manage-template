package com.aimanage.repository;

import com.aimanage.entity.MetricDefinition;
import com.aimanage.entity.enums.MetricType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface MetricDefinitionRepository extends JpaRepository<MetricDefinition, Long> {
    Optional<MetricDefinition> findByMetricKey(String metricKey);
    List<MetricDefinition> findByEnabledTrue();
    List<MetricDefinition> findByMetricType(MetricType metricType);
    boolean existsByMetricKey(String metricKey);
}
