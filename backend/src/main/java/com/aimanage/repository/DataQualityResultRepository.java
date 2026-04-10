package com.aimanage.repository;

import com.aimanage.entity.DataQualityResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DataQualityResultRepository extends JpaRepository<DataQualityResult, Long> {
    List<DataQualityResult> findByRuleIdOrderByCheckAtDesc(Long ruleId);
    List<DataQualityResult> findByStatus(String status);
    List<DataQualityResult> findTop100ByOrderByCheckAtDesc();
}
