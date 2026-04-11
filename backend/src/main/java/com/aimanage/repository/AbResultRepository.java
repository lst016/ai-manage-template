package com.aimanage.repository;

import com.aimanage.entity.AbResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AbResultRepository extends JpaRepository<AbResult, Long> {

    List<AbResult> findByExperimentIdOrderByRecordedAtDesc(Long experimentId);

    List<AbResult> findByExperimentId(Long experimentId);
}
