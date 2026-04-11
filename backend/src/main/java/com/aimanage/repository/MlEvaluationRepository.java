package com.aimanage.repository;

import com.aimanage.entity.MlEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MlEvaluationRepository extends JpaRepository<MlEvaluation, Long> {

    List<MlEvaluation> findByJobId(Long jobId);

    List<MlEvaluation> findByModelId(Long modelId);
}
