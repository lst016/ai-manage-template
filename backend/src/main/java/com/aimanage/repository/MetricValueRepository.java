package com.aimanage.repository;

import com.aimanage.entity.MetricValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MetricValueRepository extends JpaRepository<MetricValue, Long> {

    List<MetricValue> findByMetricIdAndTimestampBetween(Long metricId, LocalDateTime start, LocalDateTime end);

    List<MetricValue> findByMetricIdOrderByTimestampDesc(Long metricId);
}
