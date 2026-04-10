package com.aimanage.repository;

import com.aimanage.entity.DataQualityRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataQualityRuleRepository extends JpaRepository<DataQualityRule, Long> {
    Optional<DataQualityRule> findByRuleKey(String ruleKey);
    List<DataQualityRule> findByTableId(Long tableId);
    List<DataQualityRule> findByFieldId(Long fieldId);
    List<DataQualityRule> findByRuleType(String ruleType);
    List<DataQualityRule> findByDimension(String dimension);
}
