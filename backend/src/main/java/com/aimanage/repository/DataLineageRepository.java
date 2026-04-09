package com.aimanage.repository;

import com.aimanage.entity.DataLineage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DataLineageRepository extends JpaRepository<DataLineage, Long> {
    List<DataLineage> findBySourceTable(String sourceTable);
    List<DataLineage> findByTargetTable(String targetTable);
    List<DataLineage> findBySourceTableOrTargetTable(String sourceTable, String targetTable);
    List<DataLineage> findByPipelineId(Long pipelineId);
}
