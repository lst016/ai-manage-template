package com.aimanage.repository;

import com.aimanage.entity.DataLineageV2;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataLineageV2Repository extends JpaRepository<DataLineageV2, Long> {
    Optional<DataLineageV2> findByLineageKey(String lineageKey);
    List<DataLineageV2> findBySourceTableId(Long sourceTableId);
    List<DataLineageV2> findByTargetTableId(Long targetTableId);
    List<DataLineageV2> findBySourceTableIdOrTargetTableId(Long sourceTableId, Long targetTableId);
    List<DataLineageV2> findByJobName(String jobName);
}
