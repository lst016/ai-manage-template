package com.aimanage.repository;

import com.aimanage.entity.DataClassification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataClassificationRepository extends JpaRepository<DataClassification, Long> {
    List<DataClassification> findByTableName(String tableName);
    List<DataClassification> findByTenantId(Long tenantId);
    Optional<DataClassification> findByTableNameAndColumnName(String tableName, String columnName);
    void deleteByTableName(String tableName);
}
