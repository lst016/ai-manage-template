package com.aimanage.repository;

import com.aimanage.entity.MetricComputation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MetricComputationRepository extends JpaRepository<MetricComputation, Long> {

    List<MetricComputation> findByMetricId(Long metricId);

    List<MetricComputation> findByMetricIdOrderByComputedAtDesc(Long metricId);
}
