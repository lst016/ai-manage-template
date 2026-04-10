package com.aimanage.repository;

import com.aimanage.entity.PredictionModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

/**
 * 预测模型 Repository
 */
@Repository
public interface PredictionModelRepository extends JpaRepository<PredictionModel, Long> {
    
    List<PredictionModel> findByStatus(PredictionModel.ModelStatus status);
    
    List<PredictionModel> findByModelType(String modelType);
    
    Optional<PredictionModel> findByModelTypeAndStatus(String modelType, PredictionModel.ModelStatus status);
}
