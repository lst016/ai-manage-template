package com.aimanage.repository;

import com.aimanage.entity.SysValidationRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SysValidationRuleRepository extends JpaRepository<SysValidationRule, Long> {

    /**
     * 根据表名查询所有校验规则
     */
    List<SysValidationRule> findByTableName(String tableName);

    /**
     * 根据表名和字段名查询校验规则
     */
    List<SysValidationRule> findByTableNameAndFieldName(String tableName, String fieldName);

    /**
     * 根据表名、字段名和规则类型查询
     */
    List<SysValidationRule> findByTableNameAndFieldNameAndRuleType(String tableName, String fieldName, String ruleType);
}
