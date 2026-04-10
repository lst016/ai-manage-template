package com.aimanage.repository;

import com.aimanage.entity.AnalyticsPrediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AnalyticsPredictionRepository extends JpaRepository<AnalyticsPrediction, Long> {
    List<AnalyticsPrediction> findByTableName(String tableName);
    List<AnalyticsPrediction> findByStatus(String status);
    Optional<AnalyticsPrediction> findByTableNameAndMetricName(String tableName, String metricName);
}
