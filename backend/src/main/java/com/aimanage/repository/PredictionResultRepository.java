package com.aimanage.repository;

import com.aimanage.entity.PredictionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * 预测结果 Repository
 */
@Repository
public interface PredictionResultRepository extends JpaRepository<PredictionResult, Long> {
    
    List<PredictionResult> findByEntityTypeAndEntityId(String entityType, String entityId);
    
    List<PredictionResult> findByModelId(Long modelId);
    
    List<PredictionResult> findByEntityTypeAndEntityIdOrderByPredictionDateDesc(String entityType, String entityId);
}
