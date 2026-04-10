package com.aimanage.repository;

import com.aimanage.entity.EvaluationBenchmark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvaluationBenchmarkRepository extends JpaRepository<EvaluationBenchmark, Long> {
    List<EvaluationBenchmark> findByEvaluationIdOrderByCreatedAtDesc(Long evaluationId);
}
