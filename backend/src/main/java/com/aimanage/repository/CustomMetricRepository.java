package com.aimanage.repository;

import com.aimanage.entity.CustomMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomMetricRepository extends JpaRepository<CustomMetric, Long> {

    List<CustomMetric> findByStatus(String status);

    List<CustomMetric> findByMetricType(String metricType);

    CustomMetric findByName(String name);
}
